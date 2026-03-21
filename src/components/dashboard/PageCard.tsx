import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { FileText, MoreHorizontal, Folder, Link2 } from "lucide-react";
import { Page } from "@/hooks/usePages";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface PageCardProps {
  page: Page;
  username: string;
  folderName?: string;
  onDelete: (id: string) => void;
  index: number;
}

export default function PageCard({ page, username, folderName, onDelete, index }: PageCardProps) {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      onClick={() => router.push(`/editor/${page._id}`)}
      className="group relative flex flex-col p-5 rounded-xl bg-[#111111] border border-[rgba(255,255,255,0.06)] hover:border-purple-500/30 hover:shadow-[0_8px_30px_rgba(124,58,237,0.1)] transition-all cursor-pointer overflow-hidden h-[160px]"
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-[rgba(255,255,255,0.03)] text-gray-300">
            {page.icon ? (
              <span className="text-xl leading-none">{page.icon}</span>
            ) : (
              <FileText className="w-5 h-5 text-gray-400" />
            )}
          </div>
          <span
            className={`text-xs px-2 py-1 rounded-full border ${
              page.status === "published"
                ? "bg-green-500/10 text-green-400 border-green-500/20"
                : "bg-orange-500/10 text-orange-400 border-orange-500/20"
            }`}
          >
            {page.status === "published" ? "Published" : "Draft"}
          </span>
        </div>

        <div onClick={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger className="p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[rgba(255,255,255,0.1)] outline-none">
              <MoreHorizontal className="w-4 h-4 text-gray-400" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-[#111111] border-[rgba(255,255,255,0.06)] text-gray-200">
              <DropdownMenuItem
                className="hover:bg-[rgba(255,255,255,0.06)] focus:bg-[rgba(255,255,255,0.06)] cursor-pointer"
                onClick={() => {
                  // TODO: Move to folder
                }}
              >
                Move to folder
              </DropdownMenuItem>
              {page.status === "published" && (
                <DropdownMenuItem
                  className="hover:bg-[rgba(255,255,255,0.06)] focus:bg-[rgba(255,255,255,0.06)] cursor-pointer text-purple-400"
                  onClick={() => {
                    const url = `${window.location.origin}/${username}/${page.slug}`;
                    navigator.clipboard.writeText(url);
                    toast.success("Public link copied!");
                  }}
                >
                  <Link2 className="w-4 h-4 mr-2" />
                  Copy public link
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                className="text-red-400 hover:bg-red-500/10 focus:bg-red-500/10 hover:text-red-400 focus:text-red-400 cursor-pointer"
                onClick={() => onDelete(page._id)}
              >
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <h3 className="font-medium text-gray-100 text-lg truncate mb-auto group-hover:text-purple-400 transition-colors">
        {page.title || "Untitled"}
      </h3>

      <div className="flex items-center gap-3 text-xs text-gray-500 mt-4">
        {folderName && (
          <div className="flex items-center gap-1.5">
            <Folder className="w-3.5 h-3.5" />
            <span className="truncate max-w-[80px]">{folderName}</span>
          </div>
        )}
        <span className="truncate">
          Edited {formatDistanceToNow(new Date(page.updatedAt), { addSuffix: true })}
        </span>
      </div>
    </motion.div>
  );
}
