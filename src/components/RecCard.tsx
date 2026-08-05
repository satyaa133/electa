import { motion } from "motion/react";
import { Heart, ThumbsDown, Bookmark, Sparkles, Star, MessageSquare } from "lucide-react";
import { cn } from "../lib/utils";
import type { Recommendation } from "../services/gemini";

interface RecCardProps {
  rec: Recommendation;
  onClick: () => void;
  onFeedback: (id: string, type: "like" | "dislike" | "save") => void;
  onAsk: (rec: Recommendation) => void;
  isLiked?: boolean;
  isDisliked?: boolean;
  isSaved?: boolean;
  key?: string;
}

const RecCard = ({
  rec,
  onClick,
  onFeedback,
  onAsk,
  isLiked = false,
  isDisliked = false,
  isSaved = false,
}: RecCardProps) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      className="group relative bg-white/40 dark:bg-zinc-900/40 backdrop-blur-md rounded-[40px] border border-white/20 dark:border-zinc-800/50 shadow-xl shadow-zinc-200/50 dark:shadow-black/50 hover:shadow-2xl hover:shadow-rose-500/10 transition-all duration-500 cursor-pointer overflow-hidden flex flex-col h-full"
      onClick={onClick}
    >
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <span className="px-3 py-1 bg-zinc-100 dark:bg-zinc-900 rounded-full text-[10px] font-bold uppercase tracking-widest text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700">
            {rec.category}
          </span>
          {rec.details?.rating && (
            <div className="flex items-center gap-1 text-amber-500 font-bold text-sm">
              <Star size={14} fill="currentColor" /> {rec.details.rating}
            </div>
          )}
        </div>
        <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2 line-clamp-1">
          {rec.title}
        </h3>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm line-clamp-2 mb-4">
          {rec.description || "No description available."}
        </p>
        <div className="p-3 bg-white/20 dark:bg-zinc-900/40 rounded-xl mb-6 border border-white/10 dark:border-zinc-800/50 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-400 dark:text-zinc-300 uppercase tracking-widest mb-1">
            <Sparkles size={12} className="text-rose-500" /> AI Reasoning
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-300 italic leading-relaxed">
            "{rec.reason || "AI selected this for your current vibe."}"
          </p>
        </div>

        <div
          className="flex items-center justify-between"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => onFeedback(rec.id, "like")}
              className={cn(
                "p-2 rounded-full transition-colors",
                isLiked
                  ? "bg-rose-50 dark:bg-rose-900/30 text-rose-500"
                  : "hover:bg-rose-50 dark:hover:bg-rose-900/30 hover:text-rose-500 text-zinc-400 dark:text-zinc-500",
              )}
            >
              <Heart size={20} fill={isLiked ? "currentColor" : "none"} />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => onFeedback(rec.id, "dislike")}
              className={cn(
                "p-2 rounded-full transition-colors",
                isDisliked
                  ? "bg-zinc-100 dark:bg-zinc-600 text-zinc-900 dark:text-white"
                  : "hover:bg-zinc-100 dark:hover:bg-zinc-600 hover:text-zinc-900 dark:hover:text-white text-zinc-400 dark:text-zinc-500",
              )}
            >
              <ThumbsDown
                size={20}
                fill={isDisliked ? "currentColor" : "none"}
              />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => onAsk(rec)}
              className="flex items-center gap-2 px-3 py-2 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-all border border-rose-100/50 dark:border-rose-800/50 ml-2"
            >
              <MessageSquare size={14} /> Ask AI
            </motion.button>
          </div>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => onFeedback(rec.id, "save")}
            className={cn(
              "p-2 rounded-full transition-colors",
              isSaved
                ? "bg-blue-50 dark:bg-blue-900/30 text-blue-500"
                : "hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-500 text-zinc-400 dark:text-zinc-500",
            )}
          >
            <Bookmark size={20} fill={isSaved ? "currentColor" : "none"} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default RecCard;
