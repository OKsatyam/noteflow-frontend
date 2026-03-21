"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

import api from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import { Page } from "@/hooks/usePages";
import { analytics } from "@/lib/analytics";

// Dynamically import TiptapEditor to prevent SSR issues with Prosemirror
const TiptapEditor = dynamic(() => import("@/components/editor/TiptapEditor"), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col items-center justify-center min-h-screen text-gray-500">
      <Loader2 className="w-8 h-8 animate-spin mb-4" />
      <p>Loading Editor...</p>
    </div>
  ),
});

export default function EditorPageRoute() {
  const { data: session, status } = useSession();
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const pageId = params.pageId as string;
  const username = session?.user?.username as string | undefined;

  // Authentication Redirect
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  // Analytics: track editor open
  useEffect(() => {
    if (pageId) analytics.editorOpened(pageId)
  }, [pageId])

  // Fetch Page Data
  const { data: page, isLoading, isError } = useQuery({
    queryKey: ["page", pageId, username],
    queryFn: async (): Promise<Page> => {
      if (!username) throw new Error("Unauthenticated");
      const res = await api.get(`/api/v1/pages/${pageId}?username=${username}`);
      return res.data?.data;
    },
    enabled: !!username && !!pageId,
  });

  // Publish/Unpublish Mutation
  const togglePublishMutation = useMutation({
    mutationFn: async (shouldPublish: boolean) => {
      const endpoint = shouldPublish ? "publish" : "unpublish";
      const res = await api.patch(`/api/v1/pages/${pageId}/${endpoint}`, { username });
      return res.data;
    },
    onSuccess: (_, shouldPublish) => {
      toast.success(shouldPublish ? "Page published publicly" : "Page unpublished (draft)");
      if (shouldPublish) {
        analytics.pagePublished(pageId)
      } else {
        analytics.pageUnpublished(pageId)
      }
      if (username) {
        queryClient.invalidateQueries({ queryKey: ["page", pageId, username] });
        queryClient.invalidateQueries({ queryKey: queryKeys.pages(username) });
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to update publish status");
    }
  });

  if (status === "loading" || isLoading) {
    return (
      <div className="min-h-screen bg-[#080808] p-4 md:p-8 max-w-[720px] mx-auto space-y-6 w-full">
        <Skeleton className="h-10 w-24 bg-[rgba(255,255,255,0.05)] mb-12" />
        <Skeleton className="h-14 w-full bg-[rgba(255,255,255,0.05)] mb-8" />
        <Skeleton className="h-96 w-full bg-[rgba(255,255,255,0.05)]" />
      </div>
    );
  }

  if (isError || !page) {
    return (
      <div className="min-h-screen bg-[#080808] p-8 flex flex-col items-center justify-center text-center w-full">
        <h2 className="text-xl font-semibold text-gray-300 mb-2">Page not found</h2>
        <p className="text-gray-500 mb-6">You may not have access or it has been deleted.</p>
        <Button variant="outline" onClick={() => router.push("/dashboard")}>
          Return to Dashboard
        </Button>
      </div>
    );
  }

  const isPublished = page.status === "published";
  const folderName = (page as any).folderId?.name; // Safely mapped from populate("folderId", "name")

  return (
    <TiptapEditor
      pageId={pageId}
      username={username!}
      slug={page.slug}
      initialTitle={page.title || "Untitled"}
      initialContent={page.content}
      folderName={folderName}
      isPublished={isPublished}
      isPublishing={togglePublishMutation.isPending}
      onTogglePublish={() => togglePublishMutation.mutate(!isPublished)}
    />
  );
}
