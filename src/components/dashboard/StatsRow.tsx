import { motion } from "framer-motion";
import { FileText, Files, Folder } from "lucide-react";

interface StatsRowProps {
  totalPages: number;
  publishedPages: number;
  totalFolders: number;
}

export default function StatsRow({ totalPages, publishedPages, totalFolders }: StatsRowProps) {
  const stats = [
    { label: "Total Pages", value: totalPages, icon: Files, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
    { label: "Published", value: publishedPages, icon: FileText, color: "text-green-400", bg: "bg-green-500/10 border-green-500/20" },
    { label: "Total Folders", value: totalFolders, icon: Folder, color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: i * 0.1 }}
          className="flex items-center gap-4 p-4 rounded-xl bg-[#111111] border border-[rgba(255,255,255,0.06)]"
        >
          <div className={`p-3 rounded-lg border ${stat.bg} ${stat.color}`}>
            <stat.icon className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold">{stat.value}</div>
            <div className="text-xs text-gray-400">{stat.label}</div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
