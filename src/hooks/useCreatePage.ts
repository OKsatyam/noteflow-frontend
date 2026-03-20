import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import { toast } from "sonner";
import { Page } from "./usePages";

export function useCreatePage() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const username = session?.user?.username as string | undefined;
  const router = useRouter();

  return useMutation({
    mutationFn: async (payload: { title: string; folderId?: string }): Promise<Page> => {
      if (!username) throw new Error("Unauthenticated");
      const res = await api.post("/api/v1/pages", { ...payload, username });
      return res.data?.data;
    },
    onSuccess: (data) => {
      if (username) {
        queryClient.invalidateQueries({ queryKey: queryKeys.pages(username) });
      }
      if (data && data._id) {
        router.push(`/editor/${data._id}`);
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to create page");
    },
  });
}
