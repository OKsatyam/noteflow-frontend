import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import api from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

export interface Folder {
  _id: string;
  name: string;
  userId: string;
  isDeleted: boolean;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export function useFolders() {
  const { data: session } = useSession();
  const username = session?.user?.username as string | undefined;

  return useQuery({
    queryKey: username ? queryKeys.folders(username) : ["folders", "unauthenticated"],
    queryFn: async (): Promise<Folder[]> => {
      if (!username) return [];
      const res = await api.get(`/api/v1/folders?username=${username}`);
      return res.data?.data || [];
    },
    enabled: !!username,
  });
}
