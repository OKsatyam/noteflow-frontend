"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import Link from "next/link";
import { analytics } from "@/lib/analytics";
import {
  Leaf,
  ArrowRight,
  Menu,
  X,
  CheckCircle2,
  LayoutTemplate,
  Share2,
  Folders,
  Globe,
  Image as ImageIcon,
  Quote,
  Star,
  CheckSquare,
  Github,
  Twitter,
  Sparkles,
  Zap,
  Lock,
  MousePointer2,
  Heading1
} from "lucide-react";

// --- ANIMATION CONSTANTS ---
// We assert as 'any' to appease stricter Framer Motion typings dynamically matching array layouts
const EASE: any = [0.22, 1, 0.36, 1];
const TRANSITION = { duration: 0.6, ease: EASE };
const HOVER_TRANSITION: any = { type: "spring", stiffness: 400, damping: 25 };

const VARIANTS: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

// --- SUB-COMPONENTS ---

const NoiseOverlay = () => (
  <div className="pointer-events-none fixed inset-0 z-50 h-full w-full opacity-[0.03] mix-blend-overlay">
    <svg className="h-full w-full">
      <filter id="noise">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter="url(#noise)" />
    </svg>
  </div>
);

const AnimatedOrbs = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
    <motion.div
      animate={{
        x: [0, 30, 0],
        y: [0, -20, 0],
        scale: [1, 1.05, 1],
      }}
      transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
      className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px]"
    />
    <motion.div
      animate={{
        x: [0, -40, 0],
        y: [0, 30, 0],
        scale: [1, 1.1, 1],
      }}
      transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
      className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[150px]"
    />
    <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)]" />
  </div>
);

// Ensure clean smooth scrolling implementation helper
const smoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
  e.preventDefault();
  document.querySelector(id)?.scrollIntoView({ behavior: "smooth" });
};

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const smoothScrollLocal = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    smoothScroll(e, id);
    setMobileOpen(false);
  };

  return (
    <>
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={TRANSITION}
        className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${scrolled ? "bg-[#080808]/80 backdrop-blur-md border-b border-white/10" : "bg-transparent"
          }`}
      >
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-purple-600/20 p-2 rounded-xl border border-purple-500/30 group-hover:bg-purple-600/30 transition-colors">
              <Leaf className="w-6 h-6 text-purple-400" />
            </div>
            <span className="text-xl font-bold tracking-tight">NoteFlow</span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-300">
            <a href="#features" onClick={(e) => smoothScrollLocal(e, "#features")} className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" onClick={(e) => smoothScrollLocal(e, "#how-it-works")} className="hover:text-white transition-colors">How it works</a>
            <a href="#pricing" onClick={(e) => smoothScrollLocal(e, "#pricing")} className="hover:text-white transition-colors">Pricing</a>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">
              Login
            </Link>
            <Link href="/signup">
              <motion.button
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-white text-black px-5 py-2.5 rounded-full text-sm font-medium hover:bg-gray-100 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.1)] relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="relative z-10">Get Started Free</span>
              </motion.button>
            </Link>
          </div>

          <button className="md:hidden text-white" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="fixed top-20 left-0 right-0 bg-[#080808]/95 backdrop-blur-xl border-b border-white/10 z-[99] overflow-hidden md:hidden"
          >
            <div className="flex flex-col p-6 gap-6">
              <a href="#features" onClick={(e) => smoothScrollLocal(e, "#features")} className="text-lg font-medium text-gray-300">Features</a>
              <a href="#how-it-works" onClick={(e) => smoothScrollLocal(e, "#how-it-works")} className="text-lg font-medium text-gray-300">How it works</a>
              <a href="#pricing" onClick={(e) => smoothScrollLocal(e, "#pricing")} className="text-lg font-medium text-gray-300">Pricing</a>
              <div className="w-full h-px bg-white/10" />
              <Link href="/login" onClick={() => setMobileOpen(false)} className="text-lg font-medium text-gray-300">Login</Link>
              <Link href="/signup" onClick={() => setMobileOpen(false)}>
                <button className="w-full bg-white text-black py-3 rounded-xl font-medium">Get Started Free</button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const AnimatedText = ({ text }: { text: string }) => {
  const words = text.split(" ");
  return (
    <span className="inline-block overflow-hidden pb-4">
      {words.map((word, i) => (
        <motion.span
          key={i}
          initial={{ y: "150%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: EASE, delay: i * 0.15 }}
          className="inline-block mr-4 last:mr-0 drop-shadow-sm"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
};

const MockupEditor = () => {
  const [textIndex, setTextIndex] = useState(0);
  const lines = [
    "Welcome to NoteFlow.",
    "This is a block-based editor.",
    "Press '/' for commands.",
    "Auto-saving locally...",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % lines.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, rotateX: 20 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 1, delay: 0.6, ease: EASE }}
      className="relative w-full max-w-4xl mx-auto rounded-xl border border-white/10 bg-[#080808]/60 backdrop-blur-2xl shadow-2xl overflow-hidden mt-16 aspect-[16/10] sm:aspect-video"
      style={{ transformPerspective: 1000 }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-purple-500/5 to-transparent pointer-events-none" />

      {/* Editor Header */}
      <div className="h-12 border-b border-white/10 flex items-center px-4 gap-2">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/80" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
          <div className="w-3 h-3 rounded-full bg-green-500/80" />
        </div>
        <div className="mx-auto bg-white/5 rounded-md px-4 py-1 flex items-center gap-2">
          <Lock className="w-3 h-3 text-gray-400" />
          <span className="text-xs text-gray-400 font-mono">noteflow.app/your-workspace</span>
        </div>
      </div>

      {/* Editor Body */}
      <div className="p-8 sm:p-12 space-y-6">
        <h1 className="text-4xl font-bold tracking-tight text-white mb-8">My First Note</h1>

        <div className="flex items-start gap-4 p-3 -mx-3 rounded-lg hover:bg-white/5 transition-colors cursor-text group relative">
          <div className="opacity-0 group-hover:opacity-100 flex items-center text-gray-500 absolute -left-8 top-4 transition-opacity">
            <Menu className="w-4 h-4 cursor-grab" />
          </div>
          <Heading1 className="w-6 h-6 text-gray-500 mt-1 shrink-0" />
          <div className="w-full">
            <p className="text-xl font-medium text-gray-200">Getting Started Guide</p>
          </div>
        </div>

        <div className="flex items-start gap-4 p-3 -mx-3 rounded-lg bg-white/5 border border-white/5 relative">
          <MousePointer2 className="absolute right-4 bottom-4 w-5 h-5 text-purple-400 fill-purple-400/20" />
          <LayoutTemplate className="w-6 h-6 text-purple-400 mt-1 shrink-0" />
          <div className="w-full">
            <AnimatePresence mode="popLayout">
              <motion.p
                key={textIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="text-gray-300 relative inline-block border-r-2 border-purple-500 pr-1"
              >
                {lines[textIndex]}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>

        <div className="flex items-center gap-4 p-3 -mx-3 rounded-lg hover:bg-white/5 transition-colors cursor-text">
          <CheckSquare className="w-6 h-6 text-gray-500 shrink-0" />
          <p className="text-gray-400 line-through">Brainstorm features</p>
        </div>
      </div>

      {/* Floating Badges */}
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -right-6 top-1/4 bg-purple-600/20 backdrop-blur-md border border-purple-500/30 text-purple-300 text-sm px-4 py-2 rounded-full hidden md:flex items-center gap-2 shadow-xl"
      >
        <Sparkles className="w-4 h-4" /> Auto-saved
      </motion.div>
      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute -left-6 bottom-1/4 bg-blue-600/20 backdrop-blur-md border border-blue-500/30 text-blue-300 text-sm px-4 py-2 rounded-full hidden md:flex items-center gap-2 shadow-xl"
      >
        <Globe className="w-4 h-4" /> Published instantly
      </motion.div>
    </motion.div>
  );
};

const SocialProof = () => (
  <div className="w-full overflow-hidden py-12 border-b border-white/5 relative bg-gradient-to-b from-transparent to-[#0a0a0a]/50">
    <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#080808] to-transparent z-10" />
    <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#080808] to-transparent z-10" />

    <p className="text-center text-sm font-medium text-gray-500 mb-8 tracking-widest uppercase">
      Trusted by writers and engineers at
    </p>

    <div className="flex space-x-16 whitespace-nowrap px-8">
      <motion.div
        animate={{ x: [0, -1000] }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        className="flex space-x-16 items-center opacity-50"
      >
        {/* Repeating placeholders for infinite loop */}
        {[...Array(2)].map((_, i) => (
          <React.Fragment key={i}>
            <div className="flex items-center gap-2 font-bold text-xl"><div className="w-6 h-6 bg-white rounded-md" /> Linear</div>
            <div className="flex items-center gap-2 font-bold text-xl"><div className="w-6 h-6 bg-white rounded-full" /> Vercel</div>
            <div className="flex items-center gap-2 font-bold text-xl"><div className="w-6 h-6 bg-white rotate-45" /> Notion</div>
            <div className="flex items-center gap-2 font-bold text-xl"><div className="w-6 h-6 bg-white rounded-sm drop-shadow-[2px_2px_0_gray]" /> Craft</div>
            <div className="flex items-center gap-2 font-bold text-xl"><div className="w-6 h-6 bg-white rounded-tr-xl rounded-bl-xl" /> Raycast</div>
          </React.Fragment>
        ))}
      </motion.div>
    </div>
  </div>
);

const BentoCard = ({ title, description, icon: Icon, className, children }: any) => {
  return (
    <motion.div
      whileHover={{ scale: 1.01, y: -2 }}
      transition={HOVER_TRANSITION}
      className={`relative rounded-3xl border border-white/10 bg-[#0c0c0c] overflow-hidden group ${className}`}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="absolute top-0 right-0 p-32 -mt-16 -mr-16 bg-white/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

      <div className="relative z-10 h-full flex flex-col pt-8 px-8 pb-8">
        <div className="flex-1">
          {children}
        </div>
        <div className="mt-8">
          <div className="bg-white/10 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 border border-white/5">
            <Icon className="w-6 h-6 text-gray-200" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
          <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
        </div>
      </div>
    </motion.div>
  );
};

export default function LandingPage() {
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    // Custom cursor logic
    const moveCursor = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });

      const target = e.target as HTMLElement;
      const clickable = window.getComputedStyle(target).cursor === "pointer" || target.tagName === "A" || target.tagName === "BUTTON";
      setIsHovered(clickable);
    };

    // Enable smooth scrolling locally
    document.documentElement.style.scrollBehavior = "smooth";

    window.addEventListener("mousemove", moveCursor);
    return () => {
      window.removeEventListener("mousemove", moveCursor);
      document.documentElement.style.scrollBehavior = "auto";
    };
  }, []);

  return (
    <div className="bg-[#080808] text-white min-h-screen selection:bg-purple-900/50 selection:text-white">
      <NoiseOverlay />

      {/* Custom Cursor */}
      <motion.div
        className="pointer-events-none fixed top-0 left-0 z-[9999] rounded-full mix-blend-difference hidden lg:block border border-white"
        animate={{
          x: cursorPos.x - (isHovered ? 24 : 12),
          y: cursorPos.y - (isHovered ? 24 : 12),
          width: isHovered ? 48 : 24,
          height: isHovered ? 48 : 24,
          backgroundColor: isHovered ? "rgba(255,255,255,0.1)" : "transparent",
        }}
        transition={{ type: "spring", stiffness: 800, damping: 40, mass: 0.1 }}
      />

      <Navbar />

      <main className="relative">
        {/* HERO SECTION */}
        <section className="relative pt-40 pb-20 md:pt-52 md:pb-32 px-6 min-h-screen flex flex-col items-center justify-center">
          <AnimatedOrbs />

          <div className="relative z-10 max-w-5xl mx-auto text-center">
            <h1 className="text-6xl md:text-8xl lg:text-[7.5rem] font-bold tracking-tighter leading-[1.1] mb-8">
              <AnimatedText text="Write. Organize. Publish." />
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6, ease: EASE }}
              className="text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed font-medium"
            >
              The block-based editor for thinkers, writers, and creators.
              Turn your ideas into beautiful public pages instantly.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.8, ease: EASE }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/signup">
                <motion.button
                  whileHover={{ scale: 1.02, boxShadow: "0 0 40px rgba(124, 58, 237, 0.4)" }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => analytics.ctaClicked('hero_start_writing')}
                  className="bg-white text-black px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-100 transition-all flex items-center gap-2 group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="relative z-10 flex items-center gap-2">
                    Start Writing Free
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </motion.button>
              </Link>
              <a href="#how-it-works" onClick={(e) => smoothScroll(e, "#how-it-works")}>
                <motion.button
                  whileHover={{ scale: 1.02, backgroundColor: "rgba(255,255,255,0.05)" }}
                  whileTap={{ scale: 0.98 }}
                  className="px-8 py-4 rounded-full font-medium text-lg text-gray-300 hover:text-white transition-all flex items-center gap-2 border border-transparent hover:border-white/10"
                >
                  See how it works
                </motion.button>
              </a>
            </motion.div>

            <MockupEditor />
          </div>
        </section>

        <SocialProof />

        {/* FEATURES SECTION (BENTO GRID) */}
        <section id="features" className="py-32 px-6 max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={VARIANTS}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Everything you need to write and publish</h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">A powerful suite of tools designed to keep you in the flow state, without any clutter.</p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
            }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[340px]"
          >
            {/* Feature 1 (Large spans 2 cols) */}
            <motion.div variants={VARIANTS} className="md:col-span-2 relative">
              <BentoCard
                title="Block-based Editor"
                description="Drag, drop, and rearrange your thoughts perfectly. Every paragraph, heading, and image is a flexible block that moves with you."
                icon={LayoutTemplate}
              >
                <div className="absolute top-8 right-8 w-[60%] h-[120%] bg-[#151515] rounded-tl-xl border-t border-l border-white/10 p-6 flex flex-col gap-4 overflow-hidden transform rotate-2 shadow-2xl">
                  <div className="w-1/2 h-6 bg-white/10 rounded-md" />
                  <div className="flex gap-2 items-center">
                    <div className="w-4 h-4 rounded-full bg-purple-500/50" />
                    <div className="w-full h-3 bg-white/5 rounded-md" />
                  </div>
                  <div className="w-full h-32 bg-white/5 rounded-md border border-white/5 mt-4" />
                </div>
              </BentoCard>
            </motion.div>

            {/* Feature 2 (Small) */}
            <motion.div variants={VARIANTS} className="md:col-span-1">
              <BentoCard
                title="Instant Publishing"
                description="Turn any folder or document into a beautiful, SEO-optimized public webpage with exactly one click. No hosting required."
                icon={Globe}
              />
            </motion.div>

            {/* Feature 3 (Small) */}
            <motion.div variants={VARIANTS} className="md:col-span-1">
              <BentoCard
                title="Auto Save & History"
                description="Everything you write is saved locally and synced to the cloud instantly. Never lose a single keystroke."
                icon={CheckCircle2}
              />
            </motion.div>

            {/* Feature 4 (Large spans 2 cols) */}
            <motion.div variants={VARIANTS} className="md:col-span-2 relative">
              <BentoCard
                title="Organize with Folders"
                description="Keep your personal notes, public articles, and half-baked ideas perfectly separated with infinite folder nesting."
                icon={Folders}
              >
                <div className="absolute top-12 right-12 bottom-0 left-32 bg-gradient-to-br from-[#151515] to-[#0a0a0a] rounded-t-xl border-t border-l border-r border-white/10 p-6 shadow-2xl">
                  {/* Fake sidebar UI */}
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2 text-gray-400"><Folders className="w-4 h-4" /> <span>Projects</span></div>
                    <div className="ml-4 flex items-center gap-2 text-gray-300"><LayoutTemplate className="w-4 h-4" /> <span>Landing Page Copy</span></div>
                    <div className="ml-4 flex items-center gap-2 text-purple-400 bg-purple-500/10 px-2 py-1 rounded border border-purple-500/20"><Globe className="w-4 h-4" /> <span>My Blog</span></div>
                  </div>
                </div>
              </BentoCard>
            </motion.div>
          </motion.div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section id="how-it-works" className="py-32 bg-[#0c0c0c] border-y border-white/5 relative overflow-hidden">
          <div className="absolute top-0 right-1/4 w-[800px] h-[800px] bg-purple-900/10 rounded-full blur-[120px] pointer-events-none" />

          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={VARIANTS}
              className="mb-20 text-center"
            >
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">From idea to published in seconds</h2>
              <p className="text-xl text-gray-400">The fastest workflow you'll ever experience.</p>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { staggerChildren: 0.2 } }
              }}
              className="flex flex-col md:flex-row gap-8 relative"
            >
              {/* Connecting Line Desktop */}
              <div className="hidden md:block absolute top-[100px] left-[10%] w-[80%] h-px bg-white/10">
                <motion.div
                  initial={{ scaleX: 0, originX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.5, ease: "easeInOut", delay: 0.5 }}
                  className="w-full h-full bg-gradient-to-r from-purple-500 via-blue-500 to-purple-500"
                />
              </div>

              {[
                { num: "01", icon: Zap, title: "Create", desc: "Start a new blank page. No setup, no configuration. Just a clean slate ready for your thoughts." },
                { num: "02", icon: LayoutTemplate, title: "Write", desc: "Structure your content seamlessly with rich blocks, markdown shortcuts, and drag-and-drop." },
                { num: "03", icon: Share2, title: "Publish", desc: "Hit publish. Share the auto-generated beautiful link anywhere instantly." }
              ].map((step, i) => (
                <motion.div
                  key={i}
                  variants={VARIANTS}
                  whileHover={{ y: -8 }}
                  className="flex-1 bg-[#080808] border border-white/10 rounded-3xl p-8 relative z-10 hover:border-white/20 transition-colors"
                >
                  <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white/20 to-transparent mb-6">
                    {step.num}
                  </div>
                  <div className="bg-purple-900/30 w-12 h-12 rounded-xl flex items-center justify-center border border-purple-500/30 mb-6">
                    <step.icon className="w-6 h-6 text-purple-400" />
                  </div>
                  <h3 className="text-2xl font-bold mb-3">{step.title}</h3>
                  <p className="text-gray-400 leading-relaxed">{step.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* EDITOR SHOWCASE */}
        <section className="py-32 px-6 max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={VARIANTS}
            className="flex flex-col lg:flex-row gap-16 items-center bg-[#111] rounded-[40px] p-8 md:p-16 border border-white/10 overflow-hidden relative"
          >
            <div className="absolute top-1/2 right-0 -translate-y-1/2 w-[400px] h-[400px] bg-purple-600/30 rounded-full blur-[120px] pointer-events-none" />

            <div className="flex-1 relative z-10">
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 leading-tight">
                An editor that gets out of your way.
              </h2>
              <p className="text-lg text-gray-400 mb-8 leading-relaxed max-w-md">
                We believe tools should be invisible when you're writing, but powerful when you need them. Enter commands, add media, and format text without ever lifting your hands off the keyboard.
              </p>
              <ul className="space-y-4 mb-10">
                {["Slash commands for blocks", "Markdown shortcuts support", "Drag & Drop rearrangement", "Native image & video embeds"].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-gray-300">
                    <CheckCircle2 className="w-5 h-5 text-purple-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex-1 w-full bg-[#080808] rounded-2xl border border-white/10 shadow-2xl overflow-hidden relative z-10">
              <div className="h-10 border-b border-white/10 bg-white/5 flex items-center px-4">
                <span className="text-xs font-mono text-gray-500">Draft - Unsaved</span>
              </div>
              <div className="p-6 md:p-10 space-y-5">
                <h1 className="text-3xl font-bold text-white mb-6 focus:outline-none">The Future of Writing</h1>
                <div className="flex gap-3 items-center group">
                  <Menu className="w-4 h-4 text-gray-600 opacity-0 group-hover:opacity-100" />
                  <p className="text-gray-300 leading-relaxed font-serif text-lg">It all starts with a simple blank page. The cursor blinks, waiting for your commands.</p>
                </div>
                <div className="flex gap-3 items-center group bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl">
                  <Menu className="w-4 h-4 text-gray-600 opacity-0 group-hover:opacity-100" />
                  <div className="flex gap-3 items-start">
                    <Quote className="w-5 h-5 text-blue-400 mt-1" />
                    <p className="text-blue-200 italic font-serif text-lg">"NoteFlow is the ultimate thinking environment. It replaced three other apps for me."</p>
                  </div>
                </div>
                <div className="flex gap-3 items-center group">
                  <Menu className="w-4 h-4 text-gray-600 opacity-0 group-hover:opacity-100" />
                  <div className="w-full bg-white/5 h-32 rounded-lg border border-white/10 flex items-center justify-center border-dashed">
                    <ImageIcon className="w-6 h-6 text-gray-500" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* TESTIMONIALS */}
        <section className="py-24 px-6 relative">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={VARIANTS}
              className="text-center mb-16"
            >
              <h2 className="text-4xl font-bold tracking-tight mb-4">What creators are saying</h2>
              <p className="text-lg text-gray-400">Join thousands of writers who found their home.</p>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
              }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {[
                { name: "Sarah J.", role: "Technical Writer", text: "NoteFlow's block architecture fundamentally changed how I outline documentation. It's incredibly fast." },
                { name: "Alex K.", role: "Founder", text: "Publishing a changelog used to take 30 minutes in Webflow. Now I just write it in NoteFlow and hit publish. Magic." },
                { name: "Mia Wong", role: "UX Designer", text: "The attention to detail in the typography and micro-interactions is stunning. It's a joy to use every single day." },
                { name: "David Miller", role: "Blogger", text: "Finally an editor that doesn't get in my way. The dark mode is beautiful and the typing experience is buttery smooth." },
                { name: "Elena R.", role: "Student", text: "I use NoteFlow for all my university notes. The ability to nest folders infinitely keeps my brain organized." },
                { name: "James T.", role: "Product Manager", text: "Sharing PRDs with my team via NoteFlow public links is so much cleaner than sending Google Docs. Plus, it looks 10x better." },
              ].map((t, i) => (
                <motion.div
                  key={i}
                  variants={VARIANTS}
                  whileHover={{ y: -4, scale: 1.02 }}
                  className="bg-[#0f0f0f] border border-white/5 rounded-2xl p-8 hover:border-white/10 transition-colors"
                >
                  <div className="flex text-yellow-500 mb-4 gap-1">
                    {[...Array(5)].map((_, j) => <Star key={j} fill="currentColor" className="w-4 h-4" />)}
                  </div>
                  <p className="text-gray-300 text-lg mb-6 font-medium leading-relaxed">"{t.text}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full" />
                    <div>
                      <h4 className="font-semibold text-white">{t.name}</h4>
                      <p className="text-sm text-gray-500">{t.role}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* PRICING SECTION */}
        <section id="pricing" className="py-32 px-6 bg-[#0c0c0c] border-y border-white/5">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={VARIANTS}
              className="text-center mb-16"
            >
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Simple, transparent pricing</h2>
              <p className="text-xl text-gray-400">Everything you need to write, free forever. Upgrade when you need superpowers.</p>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { staggerChildren: 0.2 } }
              }}
              className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto"
            >
              {/* Free Tier */}
              <motion.div variants={VARIANTS} className="bg-[#111] border border-white/10 rounded-3xl p-10 relative">
                <h3 className="text-2xl font-bold mb-2">Editor</h3>
                <div className="flex items-baseline gap-2 mb-6">
                  <span className="text-5xl font-black">$0</span>
                  <span className="text-gray-400 font-medium">/ month</span>
                </div>
                <p className="text-gray-400 mb-8 border-b border-white/10 pb-8">Perfect for individuals who want to write and organize beautifully.</p>
                <ul className="space-y-4 mb-10">
                  {["Unlimited nested folders", "Block-based rich editor", "Instant public page publishing", "Auto-save & local data persistence", "Beautiful dark/light themes"].map((f, i) => (
                    <li key={i} className="flex items-center gap-3 text-gray-300">
                      <CheckCircle2 className="w-5 h-5 text-purple-500 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/signup">
                  <button
                    onClick={() => analytics.ctaClicked('pricing_get_started')}
                    className="w-full bg-white text-black font-semibold py-4 rounded-xl hover:bg-gray-200 transition-colors"
                  >
                    Get Started Free
                  </button>
                </Link>
              </motion.div>

              {/* Pro Tier (Coming Soon) */}
              <motion.div variants={VARIANTS} className="bg-[#080808] border border-purple-500/30 rounded-3xl p-10 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent pointer-events-none" />
                <div className="absolute top-6 right-6 bg-purple-500/20 text-purple-300 border border-purple-500/30 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase">
                  Coming Soon
                </div>

                <h3 className="text-2xl font-bold mb-2">NoteFlow Pro</h3>
                <div className="flex items-baseline gap-2 mb-6 opacity-50">
                  <span className="text-5xl font-black">$8</span>
                  <span className="text-gray-400 font-medium">/ month</span>
                </div>
                <p className="text-gray-400 mb-8 border-b border-white/10 pb-8 opacity-75">For power users who need advanced tools and team collaboration.</p>
                <ul className="space-y-4 mb-10 opacity-75">
                  {["Everything in Free", "AI Writing Assistant", "Real-time multiplayer editing", "Custom domain publishing", "Advanced analytics for public pages"].map((f, i) => (
                    <li key={i} className="flex items-center gap-3 text-gray-300">
                      <CheckCircle2 className="w-5 h-5 text-gray-500 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <button disabled className="w-full bg-white/5 border border-white/10 text-gray-400 font-semibold py-4 rounded-xl cursor-not-allowed">
                  Join Waitlist
                </button>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="py-40 px-6 relative overflow-hidden flex flex-col items-center justify-center text-center">
          <div className="absolute inset-0 z-0">
            <motion.div
              animate={{ x: [0, -30, 0], y: [0, 20, 0] }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="absolute top-1/2 left-1/4 w-[400px] h-[400px] bg-purple-600/20 rounded-full blur-[100px] -translate-y-1/2"
            />
            <motion.div
              animate={{ x: [0, 40, 0], y: [0, -30, 0] }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              className="absolute top-1/2 right-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] -translate-y-1/2"
            />
          </div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={VARIANTS}
            className="relative z-10"
          >
            <Leaf className="w-12 h-12 text-purple-500 mx-auto mb-8" />
            <h2 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">Start writing today. <br /> For free.</h2>
            <p className="text-xl text-gray-400 mb-10">No credit card required. No arbitrary limits. Just your thoughts.</p>
            <Link href="/signup">
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: "0 0 50px rgba(124, 58, 237, 0.5)" }}
                whileTap={{ scale: 0.95 }}
                onClick={() => analytics.ctaClicked('hero_get_started')}
                className="bg-white text-black px-10 py-5 rounded-full font-bold text-lg hover:bg-gray-100 transition-all flex items-center gap-2 mx-auto"
              >
                Get Started Free <ArrowRight className="w-6 h-6" />
              </motion.button>
            </Link>
          </motion.div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#080808] pt-16 pb-8 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 border-b border-white/5 pb-16">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <Leaf className="w-6 h-6 text-purple-400" />
              <span className="text-2xl font-bold tracking-tight">NoteFlow</span>
            </div>
            <p className="text-gray-400 max-w-sm">
              The premium block-based document editor and publishing platform designed for modern creators. Write, organize, and publish seamlessly.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Product</h4>
            <ul className="space-y-3">
              <li><a href="#features" onClick={(e) => smoothScroll(e, "#features")} className="text-gray-400 hover:text-white transition-colors">Features</a></li>
              <li><a href="#how-it-works" onClick={(e) => smoothScroll(e, "#how-it-works")} className="text-gray-400 hover:text-white transition-colors">How It Works</a></li>
              <li><a href="#pricing" onClick={(e) => smoothScroll(e, "#pricing")} className="text-gray-400 hover:text-white transition-colors">Pricing</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Changelog</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Company</h4>
            <ul className="space-y-3">
              <li><Link href="/login" className="text-gray-400 hover:text-white transition-colors">Log In</Link></li>
              <li><Link href="/signup" className="text-gray-400 hover:text-white transition-colors">Sign Up</Link></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} NoteFlow Inc. All rights reserved. Built with ❤️ by experts.
          </p>
          <div className="flex gap-4">
            <a href="#" className="text-gray-500 hover:text-white transition-colors"><Twitter className="w-5 h-5" /></a>
            <a href="#" className="text-gray-500 hover:text-white transition-colors"><Github className="w-5 h-5" /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}