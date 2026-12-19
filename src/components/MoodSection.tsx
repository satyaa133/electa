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
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.05 }}
      className="mb-10"
    >
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight mb-2">
            How are you feeling?
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400">
            Our AI uses your mood and location to suggest recommendations.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={onRefresh}
            disabled={isLoading || !mood}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all border border-zinc-100 dark:border-zinc-800"
            title="Get fresh recommendations"
          >
            <RotateCcw
              size={12}
              className={cn(isLoading && "animate-spin")}
            />
            Refresh
          </button>
          <div className="hidden md:flex items-center gap-2 text-[10px] font-mono text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            {apiContext ? (
              <span className="flex items-center gap-2">
                {apiContext.weather} • {apiContext.timeOfDay}
              </span>
            ) : (
              "Agentic Context Active"
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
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
        className="mt-4 flex items-center gap-2 max-w-xl"
      >
        <div className="relative flex-1">
          <Sparkles
            size={14}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-rose-500/70"
          />
          <input
            type="text"
            value={vibeInput}
            onChange={(e) => setVibeInput(e.target.value)}
            maxLength={80}
            placeholder="Refine vibe (e.g., 90s sci-fi, cozy cafe, upbeat)..."
            className="w-full pl-9 pr-8 py-2.5 text-xs md:text-sm bg-white/40 dark:bg-zinc-900/40 backdrop-blur-md border border-white/25 dark:border-zinc-800/60 rounded-2xl text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 transition-all"
          />
          {(vibeInput || customVibe) && (
            <button
              type="button"
              onClick={() => {
                setVibeInput("");
                onCustomVibeApply("");
              }}
              aria-label="Clear custom vibe"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={isLoading || (!vibeInput.trim() && !customVibe)}
          className="px-4 py-2.5 rounded-2xl text-xs font-bold bg-zinc-900/90 dark:bg-white/90 text-white dark:text-zinc-900 hover:bg-zinc-900 dark:hover:bg-white disabled:opacity-40 transition-all shrink-0"
        >
          Apply
        </button>
      </form>
    </motion.section>
  );
};

export default MoodSection;
