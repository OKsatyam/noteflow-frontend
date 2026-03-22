"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, CheckCircle2, XCircle, ArrowRight, Leaf, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import api from "@/lib/api";
import { useImageUpload } from "@/hooks/useImageUpload";

const STEPS = 3;

export default function OnboardingPage() {
  const router = useRouter();
  const { data: session, status, update } = useSession({
    required: true,
    onUnauthenticated() {
      router.push("/login");
    },
  });

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [globalError, setGlobalError] = useState("");

  // Step 1: Username
  const [username, setUsername] = useState("");
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);

  // Step 2: Profile
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [imageUrl, setImageUrl] = useState("");   // final URL sent to backend
  const [avatarPreview, setAvatarPreview] = useState(""); // local preview src

  // Avatar upload
  const { uploadImage: uploadAvatar, isUploading: isAvatarUploading } = useImageUpload();
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Populate initial values from session (e.g. OAuth avatar)
  useEffect(() => {
    if (session?.user?.name && !name) {
      setName(session.user.name);
    }
    if (session?.user?.image && !imageUrl) {
      setImageUrl(session.user.image);
      setAvatarPreview(session.user.image);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  // Debounced username availability check
  useEffect(() => {
    const checkUsername = async () => {
      if (!username || username.length < 3 || !/^[a-z0-9-]+$/.test(username)) {
        setUsernameAvailable(false);
        return;
      }

      setIsCheckingUsername(true);
      try {
        const res = await api.post("/api/v1/users/check-username", { username });
        setUsernameAvailable(res.data.data.available);
      } catch {
        setUsernameAvailable(false);
      } finally {
        setIsCheckingUsername(false);
      }
    };

    if (username.length > 0) {
      setIsCheckingUsername(true);
      const timer = setTimeout(checkUsername, 500);
      return () => clearTimeout(timer);
    } else {
      setUsernameAvailable(null);
    }
  }, [username]);

  const nextStep = () => {
    if (step < STEPS) {
      setDirection(1);
      setStep(step + 1);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const result = await uploadAvatar(file);
      setAvatarPreview(result.url);
      setImageUrl(result.url);
    } catch {
      toast.error("Failed to upload avatar");
    }
    if (e.target) e.target.value = "";
  };

  const submitOnboarding = async () => {
    setIsLoading(true);
    setGlobalError("");

    try {
      const res = await api.post("/api/v1/users", {
        name,
        username,
        email: session?.user?.email,
        image: imageUrl,
        bio,
        isOnboarded: true,
        provider: session?.user?.provider,
      });

      if (res.data.success) {
        await update({
          username: res.data.data.username,
          isOnboarded: true,
        });

        setDirection(1);
        setStep(3);
      }
    } catch (err: unknown) {
      const error = err as any;
      setGlobalError(error.response?.data?.message || "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleNextClick = () => {
    if (step === 1 && usernameAvailable) {
      nextStep();
    } else if (step === 2) {
      submitOnboarding();
    }
  };

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 50 : -50,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 50 : -50,
      opacity: 0,
    }),
  };

  return (
    <div className="flex flex-col w-full">
      {/* Progress Bar */}
      <div className="mb-8 space-y-2">
        <div className="flex justify-between text-xs text-gray-500 font-medium">
          <span>Step {step} of {STEPS}</span>
          <span>
            {step === 1 && "Claim your username"}
            {step === 2 && "Profile details"}
            {step === 3 && "All set!"}
          </span>
        </div>
        <Progress value={(step / STEPS) * 100} className="h-2 bg-[rgba(255,255,255,0.06)]" />
      </div>

      {globalError && (
        <div className="mb-6 text-red-500 text-sm bg-red-500/10 p-3 rounded-md border border-red-500/20">
          {globalError}
        </div>
      )}

      <div className="relative overflow-hidden min-h-[500px]">
        <AnimatePresence initial={false} custom={direction} mode="wait">
          {/* ===== STEP 1: USERNAME ===== */}
          {step === 1 && (
            <motion.div
              key="step1"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ x: { type: "spring", stiffness: 300, damping: 30 }, opacity: { duration: 0.2 } }}
              className="absolute inset-0 flex flex-col gap-6"
            >
              <div>
                <h2 className="text-2xl font-bold tracking-tight mb-2">Pick a username</h2>
                <p className="text-gray-400 text-sm">This will be your unique handle on NoteFlow.</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-gray-500">@</span>
                    <Input
                      id="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase())}
                      placeholder="johndoe"
                      className="pl-8 bg-[#111111] border-[rgba(255,255,255,0.06)] pr-10 focus:border-purple-500/50"
                    />
                    <div className="absolute right-3 top-2.5">
                      {isCheckingUsername ? (
                        <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
                      ) : usernameAvailable === true ? (
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                      ) : usernameAvailable === false ? (
                        <XCircle className="h-5 w-5 text-red-500" />
                      ) : null}
                    </div>
                  </div>
                  {username && usernameAvailable === false && !isCheckingUsername && (
                    <p className="text-red-500 text-xs">Username unavailable or invalid format (a-z, 0-9, -).</p>
                  )}
                  {username && usernameAvailable === true && !isCheckingUsername && (
                    <p className="text-green-500 text-xs">Username is available!</p>
                  )}
                </div>

                <div className="pt-4">
                  <Button
                    onClick={handleNextClick}
                    disabled={!usernameAvailable || isCheckingUsername}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white transition-all"
                  >
                    Continue <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ===== STEP 2: PROFILE ===== */}
          {step === 2 && (
            <motion.div
              key="step2"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ x: { type: "spring", stiffness: 300, damping: 30 }, opacity: { duration: 0.2 } }}
              className="absolute inset-0 flex flex-col gap-4 overflow-y-auto pb-4"
            >
              <div>
                <h2 className="text-2xl font-bold tracking-tight mb-2">Almost there!</h2>
                <p className="text-gray-400 text-sm">Add some personal touches to your profile.</p>
              </div>

              <div className="space-y-4">
                {/* Avatar upload */}
                <div className="flex flex-col items-center gap-3">
                  <div
                    onClick={() => avatarInputRef.current?.click()}
                    className="w-20 h-20 rounded-full border-2 border-dashed border-white/20 hover:border-purple-500/50 cursor-pointer transition-colors flex items-center justify-center overflow-hidden relative"
                    title="Click to upload profile photo"
                  >
                    {avatarPreview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={avatarPreview} alt="Avatar preview" className="w-full h-full object-cover" />
                    ) : isAvatarUploading ? (
                      <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-gray-600" />
                    )}
                    {/* overlay spinner while uploading over existing preview */}
                    {isAvatarUploading && avatarPreview && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <Loader2 className="w-6 h-6 animate-spin text-white" />
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">Click to upload profile photo (optional)</p>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    className="hidden"
                    onChange={handleAvatarUpload}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name">Display Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Doe"
                    className="bg-[#111111] border-[rgba(255,255,255,0.06)] focus:border-purple-500/50"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio (Optional)</Label>
                  <Input
                    id="bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Software Engineer @ Tech"
                    className="bg-[#111111] border-[rgba(255,255,255,0.06)] focus:border-purple-500/50"
                  />
                </div>

                <div className="pt-4 flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => { setDirection(-1); setStep(1); }}
                    disabled={isLoading}
                    className="w-1/3 bg-[#111111] border-[rgba(255,255,255,0.06)] hover:bg-[#1a1a1a]"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={handleNextClick}
                    disabled={!name || isLoading || isAvatarUploading}
                    className="w-2/3 bg-purple-600 hover:bg-purple-700 text-white transition-all"
                  >
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Complete Setup"}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ===== STEP 3: DONE ===== */}
          {step === 3 && (
            <motion.div
              key="step3"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ x: { type: "spring", stiffness: 300, damping: 30 }, opacity: { duration: 0.2 } }}
              className="absolute inset-0 flex flex-col items-center justify-center text-center gap-6"
            >
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.1 }}
                className="bg-purple-600/20 p-4 rounded-full border border-purple-500/30"
              >
                <Leaf className="w-16 h-16 text-purple-400" />
              </motion.div>

              <div>
                <motion.h2
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-3xl font-bold tracking-tight mb-2"
                >
                  You&apos;re all set, {username}!
                </motion.h2>
                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-gray-400"
                >
                  Your NoteFlow workspace is ready.
                </motion.p>
              </div>

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="w-full pt-4"
              >
                <Button
                  onClick={() => { window.location.href = "/dashboard"; }}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white transition-all"
                >
                  Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
