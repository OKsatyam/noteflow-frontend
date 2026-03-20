import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import api from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import { toast } from "sonner";

export function useRestorePage() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const username = session?.user?.username as string | undefined;

  return useMutation({
    mutationFn: async (pageId: string) => {
      if (!username) throw new Error("Unauthenticated");
      const res = await api.patch(`/api/v1/pages/trash/${pageId}/restore`, { username });
      return res.data;
    },
    onSuccess: () => {
      if (username) {
        queryClient.invalidateQueries({ queryKey: queryKeys.pages(username) });
        queryClient.invalidateQueries({ queryKey: [...queryKeys.pages(username), "trash"] });
      }
      toast.success("Page restored successfully");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to restore page");
    },
  });
}
