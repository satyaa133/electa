import { useState } from "react";
import { motion } from "motion/react";
import { RotateCcw, Sparkles, X } from "lucide-react";
import { cn } from "../lib/utils";
import { MOODS } from "../constants";
import MoodButton from "./MoodButton";

interface MoodSectionProps {
  mood: string | null;
  onMoodSelect: (id: string) => void;
  customVibe: string;
  onCustomVibeApply: (vibe: string) => void;
  isLoading: boolean;
  apiContext: { weather: string; timeOfDay: string } | null;
  onRefresh: () => void;
}

const MoodSection = ({
  mood,
  onMoodSelect,
  customVibe,
  onCustomVibeApply,
  isLoading,
  apiContext,
  onRefresh,
}: MoodSectionProps) => {
  const [vibeInput, setVibeInput] = useState(customVibe);
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="mb-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">
          What's your vibe?
        </h2>

        <div className="flex items-center gap-3">
          {apiContext && (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/50 dark:bg-zinc-900/50 border border-zinc-200/60 dark:border-zinc-800/60 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {apiContext.weather} • {apiContext.timeOfDay}
            </span>
          )}
          <button
            onClick={onRefresh}
            disabled={isLoading || !mood}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-zinc-600 dark:text-zinc-300 bg-white/60 dark:bg-zinc-900/60 hover:bg-white dark:hover:bg-zinc-800 disabled:opacity-40 transition-all border border-zinc-200/70 dark:border-zinc-800/80 shadow-sm"
            title="Get fresh recommendations"
          >
            <RotateCcw size={13} className={cn(isLoading && "animate-spin")} />
            Refresh
          </button>
        </div>
      </div>

      <div className="bg-white/45 dark:bg-zinc-900/45 backdrop-blur-xl border border-white/40 dark:border-zinc-800/60 rounded-3xl p-4 md:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          {MOODS.map((m) => (
            <MoodButton
              key={m.id}
              mood={m}
              isActive={mood === m.id}
              onClick={() => onMoodSelect(m.id)}
            />
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onCustomVibeApply(vibeInput.trim());
          }}
          className="flex items-center gap-2 pt-2 border-t border-zinc-200/50 dark:border-zinc-800/60"
        >
          <div className="relative flex-1">
            <Sparkles
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-rose-500/80"
            />
            <input
              type="text"
              value={vibeInput}
              onChange={(e) => setVibeInput(e.target.value)}
              maxLength={80}
              placeholder="Refine with a custom vibe (e.g., 90s sci-fi, cozy cafe, upbeat workout)..."
              className="w-full pl-9 pr-8 py-2 text-xs md:text-sm bg-white/60 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/50 rounded-full text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 transition-all"
            />
            {(vibeInput || customVibe) && (
              <button
                type="button"
                onClick={() => {
                  setVibeInput("");
                  onCustomVibeApply("");
                }}
                aria-label="Clear custom vibe"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={isLoading || (!vibeInput.trim() && !customVibe)}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:opacity-90 disabled:opacity-40 transition-all shrink-0"
          >
            Apply
          </button>
        </form>
      </div>
    </motion.section>
  );
};

export default MoodSection;
