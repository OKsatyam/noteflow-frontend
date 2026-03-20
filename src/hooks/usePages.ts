import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import api from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

export interface Page {
  _id: string;
  title: string;
  slug: string;
  content?: any;
  status: "draft" | "published";
  icon?: string;
  coverImage?: string;
  userId: string;
  folderId?: string | null;
  isDeleted: boolean;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PagesResponse {
  folders: {
    folder: {
      _id: string;
      name: string;
    };
    pages: Page[];
  }[];
  loose: Page[];
}

export function usePages() {
  const { data: session } = useSession();
  const username = session?.user?.username as string | undefined;

  return useQuery({
    queryKey: username ? queryKeys.pages(username) : ["pages", "unauthenticated"],
    queryFn: async (): Promise<PagesResponse> => {
      if (!username) return { folders: [], loose: [] };
      const res = await api.get(`/api/v1/pages?username=${username}`);
      return res.data?.data || { folders: [], loose: [] };
    },
    enabled: !!username,
  });
}
