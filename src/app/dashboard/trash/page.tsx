"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { FileText, AlertTriangle, RefreshCw, Trash2, ArrowLeft } from "lucide-react";

import { useTrashedPages } from "@/hooks/useTrashedPages";
import { useRestorePage } from "@/hooks/useRestorePage";
import { useHardDeletePage } from "@/hooks/useHardDeletePage";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function TrashPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const { data: trashedPages, isLoading } = useTrashedPages();
  const { mutate: restorePage, isPending: isRestoring } = useRestorePage();
  const { mutate: hardDeletePage, isPending: isDeleting } = useHardDeletePage();

  const [pageToDelete, setPageToDelete] = useState<string | null>(null);

  // Auth Guard
  if (status === "unauthenticated") {
    router.push("/login");
    return null;
  }

  if (status === "loading" || isLoading) {
    return (
      <div className="p-8 max-w-5xl mx-auto space-y-6 w-full h-full flex flex-col bg-[#080808]">
        <Skeleton className="h-10 w-48 bg-[rgba(255,255,255,0.05)]" />
        <div className="space-y-4">
          <Skeleton className="h-20 bg-[rgba(255,255,255,0.05)] rounded-xl" />
          <Skeleton className="h-20 bg-[rgba(255,255,255,0.05)] rounded-xl" />
          <Skeleton className="h-20 bg-[rgba(255,255,255,0.05)] rounded-xl" />
        </div>
      </div>
    );
  }

  const isEmpty = !trashedPages || trashedPages.length === 0;

  return (
    <div className="min-h-screen bg-[#080808] p-6 md:p-10 w-full overflow-x-hidden text-gray-200">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => router.push("/dashboard")}
            className="hover:bg-[rgba(255,255,255,0.05)] text-gray-400 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <motion.h1
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-3xl font-bold text-white flex items-center gap-3"
          >
            Trash
          </motion.h1>
        </div>

        {isEmpty ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center p-16 text-center border border-[rgba(255,255,255,0.05)] rounded-xl bg-[#111111]"
          >
            <div className="w-16 h-16 rounded-full bg-[rgba(255,255,255,0.03)] flex items-center justify-center mb-4">
              <Trash2 className="w-8 h-8 text-gray-500" />
            </div>
            <h2 className="text-xl font-semibold text-gray-300 mb-2">Trash is empty</h2>
            <p className="text-gray-500">Deleted pages and folders will appear here.</p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {trashedPages.map((page, index) => (
              <motion.div
                key={page._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-4 rounded-xl bg-[#111111] border border-[rgba(255,255,255,0.05)] hover:border-[rgba(255,255,255,0.1)] transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="p-2 rounded-lg bg-[rgba(255,255,255,0.03)]">
                    {page.icon ? (
                      <span className="text-xl leading-none">{page.icon}</span>
                    ) : (
                      <FileText className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-medium text-gray-200 truncate">{page.title || "Untitled"}</span>
                    {page.deletedAt && (
                      <span className="text-xs text-gray-500">
                        Deleted {formatDistanceToNow(new Date(page.deletedAt), { addSuffix: true })}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => restorePage(page._id)}
                    disabled={isRestoring || isDeleting}
                    className="text-gray-400 hover:text-green-400 hover:bg-green-500/10 h-8"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Restore
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setPageToDelete(page._id)}
                    disabled={isRestoring || isDeleting}
                    className="text-gray-400 hover:text-red-400 hover:bg-red-500/10 h-8"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Forever
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AlertDialog open={!!pageToDelete} onOpenChange={(open) => !open && setPageToDelete(null)}>
        <AlertDialogContent className="bg-[#111111] border-[rgba(255,255,255,0.06)] text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-500">
              <AlertTriangle className="w-5 h-5" />
              Delete permanently?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              This action cannot be undone. This page will be permanently deleted from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent border-[rgba(255,255,255,0.1)] text-white hover:bg-[rgba(255,255,255,0.05)] hover:text-white">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pageToDelete) {
                  hardDeletePage(pageToDelete);
                  setPageToDelete(null);
                }
              }}
              className="bg-red-600 hover:bg-red-700 text-white border-none"
            >
              Delete Forever
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
