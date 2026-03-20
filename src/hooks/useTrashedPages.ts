import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import api from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import { Page } from "./usePages";

export function useTrashedPages() {
  const { data: session } = useSession();
  const username = session?.user?.username as string | undefined;

  return useQuery({
    queryKey: username ? [...queryKeys.pages(username), "trash"] : ["pages", "trash", "unauthenticated"],
    queryFn: async (): Promise<Page[]> => {
      if (!username) return [];
      const res = await api.get(`/api/v1/pages/trash?username=${username}`);
      return res.data?.data || [];
    },
    enabled: !!username,
  });
}
