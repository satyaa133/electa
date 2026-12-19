import { motion, AnimatePresence } from "motion/react";
import { Search, Hourglass } from "lucide-react";
import { cn } from "../lib/utils";
import { normalizeTitle } from "../constants";
import RecCard from "./RecCard";
import LoadingText from "./LoadingText";
import type { Recommendation } from "../services/gemini";
import type { UserProfile } from "../types";

interface RecommendationsGridProps {
  isLoading: boolean;
  mood: string | null;
  apiError: string | null;
  recommendations: Recommendation[];
  likedIds: Set<string>;
  dislikedIds: Set<string>;
  user: UserProfile | null;
  onRecClick: (rec: Recommendation) => void;
  onFeedback: (id: string, type: "like" | "dislike" | "save") => void;
  onAsk: (rec: Recommendation) => void;
  onRetry?: () => void;
}

const RecommendationsGrid = ({
  isLoading,
  mood,
  apiError,
  recommendations,
  likedIds,
  dislikedIds,
  user,
  onRecClick,
  onFeedback,
  onAsk,
  onRetry,
}: RecommendationsGridProps) => {
  return (
    <section className="relative min-h-[400px]">
      <AnimatePresence>
        {isLoading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-center">
              <LoadingText />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-72 rounded-[32px] bg-white/40 dark:bg-zinc-900/40 backdrop-blur-md border border-white/20 dark:border-zinc-800/50 p-6 flex flex-col justify-between animate-pulse"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-5 w-20 rounded-full bg-zinc-200/70 dark:bg-zinc-800" />
                      <div className="h-4 w-10 rounded-full bg-zinc-200/70 dark:bg-zinc-800" />
                    </div>
                    <div className="h-6 w-3/4 rounded-xl bg-zinc-200/80 dark:bg-zinc-800 mb-3" />
                    <div className="space-y-2">
                      <div className="h-3.5 w-full rounded-lg bg-zinc-200/60 dark:bg-zinc-800/80" />
                      <div className="h-3.5 w-5/6 rounded-lg bg-zinc-200/60 dark:bg-zinc-800/80" />
                    </div>
                  </div>
                  <div className="h-16 w-full rounded-2xl bg-zinc-200/50 dark:bg-zinc-800/60" />
                </div>
              ))}
            </div>
          </motion.div>
        ) : mood ? (
          apiError ? (
            apiError === "Limit reached." ? (
              <motion.div
                key="error-limit"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-20 text-center"
              >
                <div className="w-20 h-20 bg-rose-50 dark:bg-rose-900/30 rounded-full flex items-center justify-center text-rose-500 mb-6 relative">
                  <Hourglass
                    size={32}
                    className="relative z-10 animate-[spin_3s_ease-in-out_infinite]"
                  />
                </div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">
                  API Limit Reached
                </h3>
                <p className="max-w-xs text-zinc-500 dark:text-zinc-400 font-medium text-sm mt-2">
                  The AI is currently at capacity. This happens when the
                  free-tier rate limit is reached.
                </p>
                <p className="text-zinc-400 dark:text-zinc-500 font-mono text-[10px] uppercase tracking-widest mt-4">
                  Please try again in a few minutes.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="error-generic"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-20 text-center"
              >
                <div className="w-20 h-20 bg-amber-50 dark:bg-amber-900/30 rounded-full flex items-center justify-center text-amber-500 mb-6 border border-amber-200 dark:border-amber-800">
                  <Hourglass size={32} className="animate-pulse" />
                </div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">
                  Something went wrong
                </h3>
                <p className="text-zinc-500 dark:text-zinc-400 font-medium text-sm mt-2">
                  We're sorry, but we couldn't fetch your recommendations right
                  now. Please try again later.
                </p>
                {onRetry && (
                  <button
                    onClick={onRetry}
                    className="mt-5 px-5 py-2 rounded-full text-xs font-semibold bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:opacity-90 transition-all"
                  >
                    Try Again
                  </button>
                )}
              </motion.div>
            )
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {recommendations.map((rec) => (
                <RecCard
                  key={rec.id}
                  rec={rec}
                  onClick={() => onRecClick(rec)}
                  onFeedback={onFeedback}
                  onAsk={onAsk}
                  isLiked={likedIds.has(normalizeTitle(rec.title))}
                  isDisliked={dislikedIds.has(normalizeTitle(rec.title))}
                  isSaved={
                    user?.bookmarks?.some(
                      (b) =>
                        b.id === rec.id ||
                        normalizeTitle(b.title) === normalizeTitle(rec.title),
                    ) || false
                  }
                />
              ))}
            </motion.div>
          )
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="w-20 h-20 bg-white/40 dark:bg-zinc-800/40 backdrop-blur-md rounded-full flex items-center justify-center text-zinc-400 dark:text-zinc-500 mb-6 border border-white/20 dark:border-zinc-700/30">
              <Search size={40} />
            </div>
            <h3 className="text-xl font-bold text-zinc-500 dark:text-zinc-400">
              Select a mood to start
            </h3>
            <p className="text-zinc-400 dark:text-zinc-500 text-sm max-w-xs mx-auto mt-2">
              Your recommendations will be generated in real-time based on your
              current emotional state and location.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default RecommendationsGrid;
