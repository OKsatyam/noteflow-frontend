import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import api from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import { toast } from "sonner";

export function useHardDeletePage() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const username = session?.user?.username as string | undefined;

  return useMutation({
    mutationFn: async (pageId: string) => {
      if (!username) throw new Error("Unauthenticated");
      const res = await api.delete(`/api/v1/pages/trash/${pageId}`, { data: { username } });
      return res.data;
    },
    onSuccess: () => {
      if (username) {
        queryClient.invalidateQueries({ queryKey: [...queryKeys.pages(username), "trash"] });
      }
      toast.success("Page permanently deleted");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to delete page permanently");
    },
  });
}
