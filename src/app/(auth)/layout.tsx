"use client";

import { motion } from "framer-motion";
import { Leaf } from "lucide-react"; // Using leaf as a stand-in logo for NoteFlow
import React from "react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#080808] text-white overflow-hidden">
      {/* 
        Left Side: Brand & Visuals
        Hidden on mobile, takes 50% width on md screens and 60% on lg 
      */}
      <div className="hidden md:flex relative w-full md:w-1/2 lg:w-[60%] flex-col items-center justify-center p-12 border-r border-[rgba(255,255,255,0.06)]">
        {/* Animated Gradient Background */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-[#080808] to-blue-900/20 z-0 pointer-events-none"
        />

        <div className="relative z-10 text-center flex flex-col items-center max-w-md">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex items-center gap-3 mb-6"
          >
            <div className="bg-purple-600/20 p-3 rounded-2xl border border-[rgba(255,255,255,0.06)]">
              <Leaf className="w-10 h-10 text-purple-400" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight">NoteFlow</h1>
          </motion.div>
          
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="text-gray-400 text-lg"
          >
            Capture your thoughts, organize your world, and boost your productivity seamlessly.
          </motion.p>
        </div>
      </div>

      {/* 
        Right Side: Auth Forms 
        Takes full width on mobile, 50%/40% on larger screens
      */}
      <div className="w-full md:w-1/2 lg:w-[40%] flex flex-col justify-center items-center p-6 sm:p-12 relative z-10 bg-[#080808] overflow-hidden max-w-full">
        {/* Mobile Logo Only */}
        <div className="md:hidden flex items-center justify-center gap-2 mb-10">
          <Leaf className="w-6 h-6 text-purple-400" />
          <h2 className="text-2xl font-bold">NoteFlow</h2>
        </div>

        <div className="w-full max-w-[400px]">
          {children}
        </div>
      </div>
    </div>
  );
}
