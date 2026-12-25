import { motion } from "motion/react";
import { Heart, ThumbsDown, Bookmark, Star, MessageSquare } from "lucide-react";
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
  index?: number;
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
  index = 0,
}: RecCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.45,
        delay: Math.min(index * 0.045, 0.25),
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{ y: -3, transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] } }}
      className="group relative bg-white/[0.025] hover:bg-white/[0.045] backdrop-blur-xl rounded-2xl border border-white/[0.06] hover:border-white/[0.13] transition-colors duration-300 cursor-pointer overflow-hidden flex flex-col h-full will-change-transform"
      onClick={onClick}
    >
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] font-normal uppercase tracking-wider text-zinc-500 shrink-0">
              {rec.category}
            </span>
            {rec.details?.year && (
              <span className="text-[11px] font-normal text-zinc-600 truncate">
                · {rec.details.year}
              </span>
            )}
          </div>
          {rec.details?.rating && (
            <div className="flex items-center gap-1 text-amber-300/80 font-normal text-xs shrink-0">
              <Star size={11} fill="currentColor" /> {rec.details.rating}
            </div>
          )}
        </div>
        <h3 className="text-lg font-medium text-zinc-100 mb-1.5 line-clamp-1 tracking-tight">
          {rec.title}
        </h3>
        <p className="text-zinc-400 text-sm font-normal line-clamp-2 mb-4 leading-relaxed">
          {rec.description || "No description available."}
        </p>
        <div className="border-l border-rose-300/35 pl-3 py-0.5 mb-5">
          <p className="text-xs font-normal text-zinc-400/90 leading-relaxed line-clamp-2">
            {rec.reason || "Selected for your current vibe."}
          </p>
        </div>

        <div
          className="flex items-center justify-between mt-auto pt-3 border-t border-white/[0.05]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-1">
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={() => onFeedback(rec.id, "like")}
              className={cn(
                "p-1.5 rounded-full transition-colors",
                isLiked
                  ? "text-rose-400 bg-rose-400/10"
                  : "text-zinc-500 hover:text-rose-300 hover:bg-white/[0.04]",
              )}
            >
              <Heart size={16} fill={isLiked ? "currentColor" : "none"} />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={() => onFeedback(rec.id, "dislike")}
              className={cn(
                "p-1.5 rounded-full transition-colors",
                isDisliked
                  ? "text-zinc-200 bg-white/[0.08]"
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.04]",
              )}
            >
              <ThumbsDown
                size={16}
                fill={isDisliked ? "currentColor" : "none"}
              />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={() => onAsk(rec)}
              className="flex items-center gap-1.5 px-2.5 py-1 text-zinc-400 hover:text-rose-200 rounded-full text-[11px] font-normal hover:bg-white/[0.05] transition-all ml-1"
            >
              <MessageSquare size={12} /> Ask
            </motion.button>
          </div>
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => onFeedback(rec.id, "save")}
            className={cn(
              "p-1.5 rounded-full transition-colors",
              isSaved
                ? "text-blue-300 bg-blue-400/10"
                : "text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.04]",
            )}
          >
            <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default RecCard;
