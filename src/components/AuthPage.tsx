import React from "react";
import { motion } from "motion/react";
import {
  Mail,
  Lock,
  ArrowRight,
  Loader2,
  Chrome,
  Github,
  User as UserIcon,
} from "lucide-react";
import { cn } from "../lib/utils";
import AppBackground from "./AppBackground";
import logoIcon from "../assets/logo-icon.png";

interface AuthPageProps {
  authMode: "login" | "signup";
  setAuthMode: (mode: "login" | "signup") => void;
  authForm: { email: string; password: string; name: string };
  setAuthForm: React.Dispatch<
    React.SetStateAction<{ email: string; password: string; name: string }>
  >;
  authError: string | null;
  emailFormError: string | null;
  setEmailFormError: (err: string | null) => void;
  isLoading: boolean;
  handleAuth: (e: React.FormEvent) => void;
  handleOAuthSignIn: (provider: "google" | "github") => void;
  onBackToLanding?: () => void;
}

const AuthPage = ({
  authMode,
  setAuthMode,
  authForm,
  setAuthForm,
  authError,
  emailFormError,
  setEmailFormError,
  isLoading,
  handleAuth,
  handleOAuthSignIn,
  onBackToLanding,
}: AuthPageProps) => {
  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-zinc-950 flex flex-col font-sans relative">
      <AppBackground />

      <div className="flex-1 flex flex-col items-center justify-center p-4 z-0">
        <motion.img
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          src={logoIcon}
          alt="Electa Logo"
          className="h-32 md:h-40 w-auto mb-8 drop-shadow-md z-10 cursor-pointer"
          onClick={onBackToLanding}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/20 dark:bg-zinc-900/40 backdrop-blur-2xl p-8 rounded-[40px] shadow-2xl shadow-zinc-200/10 dark:shadow-black/50 max-w-sm w-full border border-white/20 dark:border-zinc-800/50"
        >
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-2 tracking-tight">
              {authMode === "login" ? "Welcome Back" : "Create Account"}
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">
              {authMode === "login"
                ? "Sign in to access your personalized AI recommendations."
                : "Join Electa to get tailored suggestions based on your mood."}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4" noValidate>
            {authMode === "signup" && (
              <div className="relative">
                <UserIcon
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
                  size={18}
                />
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={authForm.name}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, name: e.target.value })
                  }
                  className="w-full pl-12 pr-4 py-4 bg-white/20 dark:bg-zinc-800/40 backdrop-blur-sm border border-white/10 dark:border-zinc-700/30 rounded-2xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 transition-all dark:text-white"
                />
              </div>
            )}
            <div>
              <div className="relative">
                <Mail
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
                  size={18}
                />
                <input
                  type="email"
                  required
                  placeholder="Email address"
                  value={authForm.email}
                  onChange={(e) => {
                    setAuthForm({ ...authForm, email: e.target.value });
                    if (emailFormError) setEmailFormError(null);
                  }}
                  className={cn(
                    "w-full pl-12 pr-4 py-4 bg-zinc-50 dark:bg-zinc-800 border rounded-2xl focus:outline-none transition-all dark:text-white",
                    emailFormError
                      ? "bg-white/20 dark:bg-zinc-800/40 backdrop-blur-sm border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                      : "bg-white/20 dark:bg-zinc-800/40 backdrop-blur-sm border-white/10 dark:border-zinc-700/30 focus:ring-2 focus:ring-rose-500/20",
                  )}
                />
              </div>
              {emailFormError && (
                <p className="text-rose-500 text-xs mt-1 ml-2">
                  {emailFormError}
                </p>
              )}
            </div>
            <div className="relative">
              <Lock
                className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
                size={18}
              />
              <input
                type="password"
                required
                placeholder="Password"
                value={authForm.password}
                onChange={(e) =>
                  setAuthForm({ ...authForm, password: e.target.value })
                }
                className="w-full pl-12 pr-4 py-4 bg-white/20 dark:bg-zinc-800/40 backdrop-blur-sm border border-white/10 dark:border-zinc-700/30 rounded-2xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 transition-all dark:text-white"
              />
            </div>

            {authError && (
              <p className="text-rose-500 text-xs font-bold text-center">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-zinc-900/90 dark:bg-white/90 backdrop-blur-md text-white dark:text-zinc-900 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-900 dark:hover:bg-white transition-all disabled:opacity-50 shadow-xl shadow-zinc-900/20 dark:shadow-white/10 group border border-white/10 dark:border-zinc-800/50"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={18} />
              ) : authMode === "login" ? (
                "Sign In"
              ) : (
                "Sign Up"
              )}{" "}
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-100 dark:border-zinc-700"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white/40 dark:bg-zinc-900/40 backdrop-blur-md px-4 py-1 rounded-full text-zinc-500 dark:text-zinc-400 font-bold tracking-widest border border-white/10 dark:border-zinc-800/50">
                Or continue with
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleOAuthSignIn("google")}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 py-3 bg-white/20 dark:bg-zinc-800/40 backdrop-blur-sm border border-white/10 dark:border-zinc-700/30 rounded-2xl hover:bg-white/40 dark:hover:bg-zinc-800/60 transition-all text-sm font-bold disabled:opacity-50 dark:text-white"
            >
              {isLoading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Chrome size={18} className="text-rose-500" />
              )}{" "}
              Google
            </button>
            <button
              onClick={() => handleOAuthSignIn("github")}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 py-3 bg-white/20 dark:bg-zinc-800/40 backdrop-blur-sm border border-white/10 dark:border-zinc-700/30 rounded-2xl hover:bg-white/40 dark:hover:bg-zinc-800/60 transition-all text-sm font-bold disabled:opacity-50 dark:text-white"
            >
              {isLoading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Github size={18} />
              )}{" "}
              GitHub
            </button>
          </div>
          <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
            {authMode === "login"
              ? "Don't have an account?"
              : "Already have an account?"}{" "}
            <button
              onClick={() =>
                setAuthMode(authMode === "login" ? "signup" : "login")
              }
              className="text-zinc-900 dark:text-white font-bold hover:underline"
            >
              {authMode === "login" ? "Sign up" : "Log in"}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default AuthPage;
