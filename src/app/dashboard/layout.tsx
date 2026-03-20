"use client";

import { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { Menu } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const router = useRouter();
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      router.push("/login");
    },
  });

  if (status === "loading") {
    return (
      <div className="flex h-screen bg-[#080808] text-white items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#080808] text-white overflow-hidden">
      {/* Sidebar handles its own fixed desktop and mobile slide-in overlay states */}
      <Sidebar isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen} />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full relative min-w-0 overflow-y-auto">
        {/* Mobile Header Toggle */}
        <div className="md:hidden flex items-center p-4 border-b border-[rgba(255,255,255,0.06)] bg-[#080808] z-30 sticky top-0">
          <button
            onClick={() => setIsMobileOpen(true)}
            className="p-2 -ml-2 rounded-md hover:bg-[rgba(255,255,255,0.06)] transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="ml-2 font-semibold">NoteFlow</span>
        </div>

        {/* Content Wrapper */}
        <div className="flex-1 w-full max-w-[1200px] mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
