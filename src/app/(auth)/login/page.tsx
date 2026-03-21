"use client";

import { useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, Variants } from "framer-motion";
import { Github, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { analytics } from "@/lib/analytics";

export default function LoginPage() {
  const router = useRouter();
  const { update } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [providerLoading, setProviderLoading] = useState<string | null>(null);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
  };

  const handleCredentialsLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setIsLoading(true);
    setError("");
    console.log("=== LOGIN FORM SUBMITTED ===");

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      console.log("SignIn result:", JSON.stringify(res));
      console.log("res.ok:", res?.ok);
      console.log("res.error:", res?.error);
      console.log("res.url:", res?.url);

      if (res?.error) {
        console.log("Login failed:", res.error);
        setError("Invalid email or password.");
        setIsLoading(false);
      } else {
        console.log("Login succeeded — redirecting to /dashboard");
        analytics.loginCompleted("credentials");
        // Hard redirect — forces full page reload so session loads correctly on Vercel
        window.location.href = "/dashboard";
      }
    } catch (err) {
      console.log("Login encountered catch error:", err);
      setError("An unexpected error occurred.");
      setIsLoading(false);
    }
  };

  const handleOAuthLogin = async (provider: "google" | "github") => {
    setProviderLoading(provider);
    analytics.loginCompleted(provider);
    await signIn(provider, { callbackUrl: "/dashboard", redirect: true });
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-6"
    >
      <motion.div variants={itemVariants} className="text-center">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome Back</h1>
        <p className="text-gray-400">Log in to your NoteFlow account.</p>
      </motion.div>

      <motion.div variants={itemVariants} className="flex flex-col gap-3">
        <Button
          variant="outline"
          className="w-full bg-[#111111] border-[rgba(255,255,255,0.06)] hover:bg-[#1a1a1a] transition-all duration-200"
          onClick={() => handleOAuthLogin("google")}
          disabled={providerLoading !== null || isLoading}
        >
          {providerLoading === "google" ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.16v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.16C1.43 8.55 1 10.22 1 12s.43 3.45 1.16 4.93l3.68-2.84z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.16 7.07l3.68 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
          )}
          Continue with Google
        </Button>
        <Button
          variant="outline"
          className="w-full bg-[#111111] border-[rgba(255,255,255,0.06)] hover:bg-[#1a1a1a] transition-all duration-200"
          onClick={() => handleOAuthLogin("github")}
          disabled={providerLoading !== null || isLoading}
        >
          {providerLoading === "github" ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Github className="mr-2 h-5 w-5" />
          )}
          Continue with GitHub
        </Button>
      </motion.div>

      <motion.div variants={itemVariants} className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[rgba(255,255,255,0.06)]"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-[#080808] text-gray-500">
            or continue with email
          </span>
        </div>
      </motion.div>

      {error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-red-500 text-sm text-center bg-red-500/10 p-3 rounded-md border border-red-500/20"
        >
          {error}
        </motion.div>
      )}

      <form onSubmit={handleCredentialsLogin} className="flex flex-col gap-4">
        <motion.div variants={itemVariants} className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading || providerLoading !== null}
            className="bg-[#111111] border-[rgba(255,255,255,0.06)] focus:border-purple-500/50"
            placeholder="you@example.com"
          />
        </motion.div>
        <motion.div variants={itemVariants} className="flex flex-col gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading || providerLoading !== null}
            className="bg-[#111111] border-[rgba(255,255,255,0.06)] focus:border-purple-500/50"
            placeholder="••••••••"
          />
        </motion.div>

        <motion.div variants={itemVariants} className="pt-2">
          <Button
            type="submit"
            className="w-full bg-purple-600 hover:bg-purple-700 text-white transition-all duration-300"
            disabled={isLoading || providerLoading !== null}
          >
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Log In"}
          </Button>
        </motion.div>
      </form>

      <motion.div variants={itemVariants} className="text-center text-sm text-gray-400 mt-2">
        Don't have an account?{" "}
        <Link href="/signup" className="text-purple-400 hover:text-purple-300 transition-colors">
          Sign up
        </Link>
      </motion.div>
    </motion.div>
  );
}
