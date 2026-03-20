import { motion } from "framer-motion";
import { Plus, FolderPlus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  onCreatePage: () => void;
  onCreateFolder: () => void;
  isCreating: boolean;
}

export default function EmptyState({ onCreatePage, onCreateFolder, isCreating }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center max-w-md mx-auto"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="w-48 h-48 mb-6 text-[#222]"
      >
        <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="30" y="30" width="140" height="140" rx="16" stroke="currentColor" strokeWidth="4" strokeDasharray="10 10" />
          <path d="M70 100H130M100 70V130" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </motion.div>

      <h2 className="text-2xl font-semibold mb-2">Your workspace is empty</h2>
      <p className="text-gray-400 mb-8">Start writing your first page or organize with folders</p>

      <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
        <Button
          onClick={onCreatePage}
          disabled={isCreating}
          className="bg-purple-600 hover:bg-purple-700 text-white shadow-[0_0_15px_rgba(124,58,237,0.3)] transition-all duration-300"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create your first page
        </Button>
        <Button
          onClick={onCreateFolder}
          variant="outline"
          disabled={isCreating}
          className="bg-[#111111] border-[rgba(255,255,255,0.06)] hover:bg-[#1a1a1a] transition-all duration-300"
        >
          <FolderPlus className="w-4 h-4 mr-2" />
          Create a folder
        </Button>
      </div>
    </motion.div>
  );
}
