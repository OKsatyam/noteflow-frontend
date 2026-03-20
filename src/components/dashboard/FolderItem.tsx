import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Folder, MoreHorizontal, Check, X, Plus } from "lucide-react";
import { Page } from "@/hooks/usePages";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";

interface FolderItemProps {
  folder: { _id: string; name: string };
  pages: Page[];
  onRename: (id: string, newName: string) => void;
  onDelete: (id: string) => void;
  onPageClick: (pageId: string) => void;
  onAddPage: (folderId: string) => void;
  onDeletePage: (pageId: string) => void;
}

export default function FolderItem({ folder, pages, onRename, onDelete, onPageClick, onAddPage, onDeletePage }: FolderItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(folder.name);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isRenaming && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isRenaming]);

  const handleRenameSubmit = () => {
    if (renameValue.trim() && renameValue !== folder.name) {
      onRename(folder._id, renameValue.trim());
    } else {
      setRenameValue(folder.name); // revert if empty
    }
    setIsRenaming(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleRenameSubmit();
    if (e.key === "Escape") {
      setRenameValue(folder.name);
      setIsRenaming(false);
    }
  };

  return (
    <div className="mb-1">
      <div
        className="group flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-[rgba(255,255,255,0.04)] cursor-pointer text-sm font-medium text-gray-300 transition-colors"
        onClick={() => !isRenaming && setIsExpanded(!isExpanded)}
        onDoubleClick={() => setIsRenaming(true)}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <motion.div animate={{ rotate: isExpanded ? 90 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
          </motion.div>
          <Folder className="w-3.5 h-3.5 text-gray-400 shrink-0" />

          {isRenaming ? (
            <div className="flex items-center gap-1 flex-1" onClick={(e) => e.stopPropagation()}>
              <Input
                ref={inputRef}
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={handleRenameSubmit}
                className="h-6 px-1.5 py-0 bg-[#080808] border-[rgba(255,255,255,0.1)] focus-visible:ring-1 focus-visible:ring-purple-500 text-xs"
              />
            </div>
          ) : (
            <span className="truncate">{folder.name}</span>
          )}
        </div>

        {!isRenaming && (
          <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => onAddPage(folder._id)}
              className="p-1 rounded hover:bg-[rgba(255,255,255,0.1)] transition-colors focus:outline-none mr-1"
            >
              <Plus className="w-3.5 h-3.5 text-gray-400 hover:text-white" />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger className="outline-none p-1 rounded hover:bg-[rgba(255,255,255,0.1)] transition-opacity">
                <MoreHorizontal className="w-3.5 h-3.5 text-gray-500" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="bg-[#111111] border-[rgba(255,255,255,0.06)] text-gray-200 min-w-[140px]">
                <DropdownMenuItem
                  className="cursor-pointer hover:bg-[rgba(255,255,255,0.06)] focus:bg-[rgba(255,255,255,0.06)] text-xs"
                  onClick={() => setIsRenaming(true)}
                >
                  Rename
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer text-red-400 hover:text-red-400 hover:bg-red-500/10 focus:bg-red-500/10 text-xs"
                  onClick={() => onDelete(folder._id)}
                >
                  Delete Folder
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      {/* Expanded Pages Tree */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="pl-6 ml-[11px] border-l border-[rgba(255,255,255,0.1)] flex flex-col gap-0.5 py-1">
              {pages.length === 0 ? (
                <div className="text-xs text-gray-500 py-1 pl-2">No pages inside</div>
              ) : (
                pages.map((page) => (
                  <div
                    key={page._id}
                    className="group flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-[rgba(255,255,255,0.04)] transition-colors"
                  >
                    <div 
                      className="flex items-center gap-2 cursor-pointer flex-1 min-w-0"
                      onClick={() => onPageClick(page._id)}
                    >
                      <span className="shrink-0">{page.icon || "📄"}</span>
                      <span className="truncate text-xs text-gray-400 hover:text-gray-200">{page.title || "Untitled"}</span>
                    </div>

                    <div onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger className="opacity-0 group-hover:opacity-100 p-1 hover:bg-[rgba(255,255,255,0.1)] rounded transition-opacity">
                          <MoreHorizontal className="w-3 h-3 text-gray-500" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="bg-[#111111] border-[rgba(255,255,255,0.06)] text-gray-200">
                          <DropdownMenuItem
                            className="cursor-pointer text-red-400 hover:text-red-400 hover:bg-red-500/10 focus:bg-red-500/10 text-xs"
                            onClick={() => onDeletePage(page._id)}
                          >
                            Move to trash
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
