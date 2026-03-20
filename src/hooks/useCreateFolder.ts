import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import api from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import { toast } from "sonner";
import { Folder } from "./useFolders";

export function useCreateFolder() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const username = session?.user?.username as string | undefined;

  return useMutation({
    mutationFn: async (payload: { name: string }): Promise<Folder> => {
      if (!username) throw new Error("Unauthenticated");
      const res = await api.post("/api/v1/folders", { ...payload, username });
      return res.data?.data;
    },
    onSuccess: () => {
      if (username) {
        queryClient.invalidateQueries({ queryKey: queryKeys.folders(username) });
        queryClient.invalidateQueries({ queryKey: queryKeys.pages(username) });
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to create folder");
    },
  });
}
