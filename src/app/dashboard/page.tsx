"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { usePages } from "@/hooks/usePages";
import { useFolders } from "@/hooks/useFolders";
import { useCreatePage } from "@/hooks/useCreatePage";
import { useCreateFolder } from "@/hooks/useCreateFolder";
import { useDeletePage } from "@/hooks/useDeletePage";
import { queryKeys } from "@/lib/queryKeys";

import EmptyState from "@/components/dashboard/EmptyState";
import StatsRow from "@/components/dashboard/StatsRow";
import PageCard from "@/components/dashboard/PageCard";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();
  const username = session?.user?.username as string | undefined;

  const { data: pagesData, isLoading: pagesLoading } = usePages();
  const { data: folders, isLoading: foldersLoading } = useFolders();
  const { mutate: createPage, isPending: isCreatingPage } = useCreatePage();

  // Stats Logic
  const allPages = [
    ...(pagesData?.loose || []),
    ...(pagesData?.folders.flatMap((f) => f.pages) || []),
  ].filter(p => !p.isDeleted);

  const publishedCount = allPages.filter((p) => p.status === "published").length;
  const totalFolders = folders?.length || 0;

  // Sorting
  const recentlyEdited = [...allPages].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  ).slice(0, 6); // show latest 6

  // Folder mutation
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const { mutate: createFolder, isPending: isCreatingFolderPending } = useCreateFolder();
  const { mutate: deletePage } = useDeletePage();

  const handleCreatePage = () => {
    createPage({ title: "Untitled" });
  };

  const handleCreateFolder = () => {
    // In actual implementation this might open a dialog, but for now we'll create a default one
    // to satisfy the Empty State CTA requirement easily, or toggle a sidebar state.
    if (!username) return;
    createFolder({ name: "New Folder" });
  };

  const handleDeletePage = (id: string) => {
    deletePage(id);
  };

  if (status === "loading" || pagesLoading || foldersLoading) {
    return (
      <div className="p-8 max-w-7xl mx-auto space-y-8 w-full">
        <Skeleton className="h-10 w-64 bg-[rgba(255,255,255,0.05)]" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Skeleton className="h-24 bg-[rgba(255,255,255,0.05)] rounded-xl" />
          <Skeleton className="h-24 bg-[rgba(255,255,255,0.05)] rounded-xl" />
          <Skeleton className="h-24 bg-[rgba(255,255,255,0.05)] rounded-xl" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <Skeleton className="h-40 bg-[rgba(255,255,255,0.05)] rounded-xl" />
          <Skeleton className="h-40 bg-[rgba(255,255,255,0.05)] rounded-xl" />
          <Skeleton className="h-40 bg-[rgba(255,255,255,0.05)] rounded-xl" />
        </div>
      </div>
    );
  }

  const isEmpty = allPages.length === 0 && totalFolders === 0;

  return (
    <div className="p-6 md:p-10 w-full overflow-x-hidden">
      {isEmpty ? (
        <EmptyState
          onCreatePage={handleCreatePage}
          onCreateFolder={handleCreateFolder}
          isCreating={isCreatingPage || isCreatingFolderPending}
        />
      ) : (
        <div className="max-w-[1200px] mx-auto 2xl:max-w-[1400px]">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="text-3xl font-bold mb-8 text-gray-100"
          >
            {getGreeting()}, {session?.user?.name?.split(" ")[0]} 👋
          </motion.h1>

          <StatsRow
            totalPages={allPages.length}
            publishedPages={publishedCount}
            totalFolders={totalFolders}
          />

          {recentlyEdited.length > 0 && (
            <div className="mb-12">
              <h2 className="text-lg font-semibold mb-4 text-gray-300">Recently edited</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {recentlyEdited.map((page, index) => {
                  const folder = folders?.find(f => f._id === page.folderId);
                  return (
                    <PageCard
                      key={page._id}
                      page={page}
                      username={username!}
                      folderName={folder?.name}
                      onDelete={handleDeletePage}
                      index={index}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Additional "All Pages" view could go here. For now we just show recent 6 */}
          {allPages.length > 6 && (
            <div>
              <h2 className="text-lg font-semibold mb-4 text-gray-300">All pages</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {allPages.slice(6).map((page, index) => {
                  const folder = folders?.find(f => f._id === page.folderId);
                  return (
                    <PageCard
                      key={page._id}
                      page={page}
                      username={username!}
                      folderName={folder?.name}
                      onDelete={handleDeletePage}
                      index={index}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Helper for Greeting
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}
