import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Trash2,
  Settings,
  LogOut,
  FileText,
  MoreHorizontal,
  FolderPlus,
  Folder
} from "lucide-react";

import { useFolders } from "@/hooks/useFolders";
import { usePages, Page } from "@/hooks/usePages";
import { useCreatePage } from "@/hooks/useCreatePage";
import { useCreateFolder } from "@/hooks/useCreateFolder";
import { useDeleteFolder } from "@/hooks/useDeleteFolder";
import { useDeletePage } from "@/hooks/useDeletePage";
import { queryKeys } from "@/lib/queryKeys";
import api from "@/lib/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import FolderItem from "./FolderItem";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

interface SidebarProps {
  isMobileOpen: boolean;
  setIsMobileOpen: (v: boolean) => void;
}

export default function Sidebar({ isMobileOpen, setIsMobileOpen }: SidebarProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();
  const username = session?.user?.username as string | undefined;

  const [isCollapsed, setIsCollapsed] = useState(false);

  // Folders and Pages Queries
  const { data: folders = [], isLoading: foldersLoading, isError: foldersError } = useFolders();
  const { data: pagesData, isLoading: pagesLoading, isError: pagesError } = usePages();
  const loosePages = pagesData?.loose || [];
  const folderPagesMap = pagesData?.folders || [];

  const { mutate: createPage, isPending: isCreatingPage } = useCreatePage();
  const { mutate: createFolder } = useCreateFolder();
  const { mutate: deleteFolder } = useDeleteFolder();
  const { mutate: deletePage } = useDeletePage();

  // UI States
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const newFolderInputRef = useRef<HTMLInputElement>(null);

  // Dialog States
  const [pageToDelete, setPageToDelete] = useState<string | null>(null);
  const [folderToDelete, setFolderToDelete] = useState<string | null>(null);

  useEffect(() => {
    if (isCreatingFolder && newFolderInputRef.current) {
      newFolderInputRef.current.focus();
    }
  }, [isCreatingFolder]);

  // Mutations
  const renameFolderMutation = useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      await api.patch(`/api/v1/folders/${id}`, { username, name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.folders(username!) });
      toast.success("Folder renamed");
    }
  });

  // Handlers
  const handleCreatePage = () => {
    createPage({ title: "Untitled" });
  };

  const handleCreateFolderSubmit = () => {
    if (newFolderName.trim()) {
      createFolder({ name: newFolderName.trim() });
      setIsCreatingFolder(false);
      setNewFolderName("");
    } else {
      setIsCreatingFolder(false);
    }
  };

  const sidebarWidth = isCollapsed ? 60 : 260;

  return (
    <>
      {/* Mobile Overlay Backdrop */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileOpen(false)}
            className="md:hidden fixed inset-0 bg-black/80 z-40"
          />
        )}
      </AnimatePresence>

      <motion.aside
        animate={{ width: sidebarWidth }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className={`
          fixed md:relative top-0 left-0 h-screen z-50
          bg-[#0f0f0f] border-r border-[rgba(255,255,255,0.06)]
          flex flex-col text-sm text-gray-400 overflow-hidden
          ${isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          transition-transform md:transition-none duration-300
        `}
      >
        {/* Top Section */}
        <div className="p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <AnimatePresence initial={false}>
              {!isCollapsed && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  className="font-bold text-white text-lg flex items-center gap-2 whitespace-nowrap overflow-hidden"
                >
                  <div className="w-6 h-6 rounded bg-purple-600/20 border border-purple-500/30 flex items-center justify-center flex-shrink-0">
                    <span className="text-purple-400 text-xs text-center font-black pb-[1px]">N</span>
                  </div>
                  NoteFlow
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-1 hover:bg-[rgba(255,255,255,0.06)] rounded-md transition-colors z-10 mx-auto"
            >
              {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5 text-gray-500 hover:text-white" />}
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <button className="flex items-center gap-2 p-2 hover:bg-[rgba(255,255,255,0.04)] rounded-md transition-colors w-full text-left">
              <Search className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span className="truncate">Search</span>}
            </button>
            <Button
              onClick={handleCreatePage}
              disabled={isCreatingPage}
              className={`w-full bg-purple-600 hover:bg-purple-700 text-white flex gap-2 ${isCollapsed ? 'px-0 justify-center' : ''}`}
            >
              <Plus className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span className="truncate">New Page</span>}
            </Button>
          </div>
        </div>

        {/* Scrollable Middle */}
        <div className="flex-1 overflow-y-auto px-2 pb-4 scrollbar-thin scrollbar-thumb-[rgba(255,255,255,0.1)] hover:scrollbar-thumb-[rgba(255,255,255,0.2)]">
          {!isCollapsed && (
            <>
              {/* Folders Section */}
              <div className="mt-4 mb-1 px-2 flex items-center justify-between group">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Folders</span>
                <button
                  onClick={() => setIsCreatingFolder(true)}
                  className="hover:bg-[rgba(255,255,255,0.1)] p-0.5 rounded transition-all"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                </button>
              </div>

              {isCreatingFolder && (
                <div className="px-2 py-1 flex items-center gap-2">
                  <Folder className="w-3.5 h-3.5 text-gray-400" />
                  <Input
                    ref={newFolderInputRef}
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCreateFolderSubmit();
                      if (e.key === "Escape") {
                        setIsCreatingFolder(false);
                        setNewFolderName("");
                      }
                    }}
                    onBlur={handleCreateFolderSubmit}
                    className="h-6 px-1.5 py-0 bg-[#080808] border-[rgba(255,255,255,0.1)] text-xs text-white"
                    placeholder="Folder name..."
                  />
                </div>
              )}

              {foldersError ? (
                <div className="px-2 space-y-2 mt-2 text-xs text-red-500">Failed to load folders</div>
              ) : foldersLoading ? (
                <div className="px-2 space-y-2 mt-2">
                  <Skeleton className="h-5 w-full bg-[rgba(255,255,255,0.05)]" />
                  <Skeleton className="h-5 w-5/6 bg-[rgba(255,255,255,0.05)]" />
                </div>
              ) : (
                <div className="flex flex-col">
                  {folderPagesMap.map(({ folder, pages }) => (
                    <FolderItem
                      key={folder._id}
                      folder={folder}
                      pages={pages}
                      onRename={(id, name) => renameFolderMutation.mutate({ id, name })}
                      onDelete={(id) => setFolderToDelete(id)}
                      onPageClick={(id) => router.push(`/editor/${id}`)}
                      onAddPage={(folderId: string) => createPage({ title: "Untitled", folderId })}
                      onDeletePage={(pageId: string) => setPageToDelete(pageId)}
                    />
                  ))}
                </div>
              )}

              {/* Loose Pages Section */}
              <div className="mt-6 mb-1 px-2">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Pages</span>
              </div>

              {pagesError ? (
                <div className="px-2 space-y-2 mt-2 text-xs text-red-500">Failed to load pages</div>
              ) : pagesLoading ? (
                <div className="px-2 space-y-2 mt-2">
                  <Skeleton className="h-5 w-full bg-[rgba(255,255,255,0.05)]" />
                  <Skeleton className="h-5 w-4/5 bg-[rgba(255,255,255,0.05)]" />
                </div>
              ) : (
                <div className="flex flex-col gap-0.5">
                  {loosePages.length === 0 && <div className="px-2 text-xs text-gray-600">No loose pages</div>}
                  {loosePages.map((page) => (
                    <div
                      key={page._id}
                      className="group flex items-center justify-between px-2 py-1.5 hover:bg-[rgba(255,255,255,0.04)] rounded-md cursor-pointer transition-colors"
                      onClick={() => router.push(`/editor/${page._id}`)}
                    >
                      <div className="flex items-center gap-2 min-w-0 pr-2">
                        <span className="shrink-0">{page.icon || <FileText className="w-3.5 h-3.5 text-gray-400" />}</span>
                        <span className="truncate text-gray-300">{page.title || "Untitled"}</span>
                      </div>
                      <div onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger className="opacity-0 group-hover:opacity-100 p-1 hover:bg-[rgba(255,255,255,0.1)] rounded transition-opacity">
                            <MoreHorizontal className="w-3.5 h-3.5 text-gray-500" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start" className="bg-[#111111] border-[rgba(255,255,255,0.06)] text-gray-200">
                            <DropdownMenuItem className="text-red-400 hover:bg-red-500/10 focus:bg-red-500/10 focus:text-red-400 cursor-pointer text-xs" onClick={() => setPageToDelete(page._id)}>
                              Move to trash
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button onClick={() => router.push('/dashboard/trash')} className="flex items-center gap-2 px-2 py-2 mt-4 hover:bg-[rgba(255,255,255,0.04)] rounded-md transition-colors w-full text-left text-gray-500 hover:text-gray-300">
                <Trash2 className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm truncate">Trash</span>
              </button>
            </>
          )}

          {isCollapsed && (
            <div className="flex flex-col gap-4 items-center mt-4 text-gray-500">
              <div title="Folders"><Folder className="w-5 h-5" /></div>
              <div title="Pages"><FileText className="w-5 h-5" /></div>
              <div title="Trash"><Trash2 className="w-5 h-5" /></div>
            </div>
          )}
        </div>

        {/* Bottom Profile Section */}
        <div className="p-3 border-t border-[rgba(255,255,255,0.06)] bg-[#0a0a0a]">
          <div className={`flex items-center gap-2 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 text-white flex items-center justify-center font-bold flex-shrink-0">
                {session?.user?.name?.charAt(0) || "U"}
              </div>
              {!isCollapsed && (
                <div className="flex flex-col min-w-0">
                  <span className="text-white text-sm font-medium truncate">{session?.user?.name}</span>
                  <span className="text-xs text-gray-500 truncate">@{session?.user?.username}</span>
                </div>
              )}
            </div>

            {!isCollapsed && (
              <div className="flex items-center">
                <DropdownMenu>
                  <DropdownMenuTrigger className="p-1.5 rounded-md hover:bg-[rgba(255,255,255,0.06)] transition-colors">
                    <Settings className="w-4 h-4 text-gray-400" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-[#111111] border-[rgba(255,255,255,0.06)] text-gray-200 min-w-[160px]">
                    <DropdownMenuItem className="cursor-pointer hover:bg-[rgba(255,255,255,0.06)] focus:bg-[rgba(255,255,255,0.06)]">
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => signOut({ callbackUrl: "/login" })}
                      className="cursor-pointer text-red-400 hover:bg-red-500/10 focus:bg-red-500/10 focus:text-red-400 flex items-center justify-between"
                    >
                      Log out
                      <LogOut className="w-3.5 h-3.5 ml-2" />
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>
        </div>
      </motion.aside>

      {/* Delete Dialogs */}
      <AlertDialog open={!!pageToDelete} onOpenChange={(open) => !open && setPageToDelete(null)}>
        <AlertDialogContent className="bg-[#111111] border-[rgba(255,255,255,0.06)] text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Move page to trash?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              This page will be moved to the trash. You can restore it later if needed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent border-[rgba(255,255,255,0.1)] text-white hover:bg-[rgba(255,255,255,0.05)] hover:text-white">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => { if (pageToDelete) { deletePage(pageToDelete); setPageToDelete(null); } }}
              className="bg-red-600 hover:bg-red-700 text-white border-none"
            >
              Move to Trash
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!folderToDelete} onOpenChange={(open) => !open && setFolderToDelete(null)}>
        <AlertDialogContent className="bg-[#111111] border-[rgba(255,255,255,0.06)] text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete folder?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Deleting this folder will move all pages inside to trash. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent border-[rgba(255,255,255,0.1)] text-white hover:bg-[rgba(255,255,255,0.05)] hover:text-white">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => { if (folderToDelete) { deleteFolder(folderToDelete); setFolderToDelete(null); } }}
              className="bg-red-600 hover:bg-red-700 text-white border-none"
            >
              Delete Folder
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
