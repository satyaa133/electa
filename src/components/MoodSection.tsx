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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="mb-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-xl md:text-2xl font-normal text-zinc-100 tracking-tight">
          What's your vibe?
        </h2>

        <div className="flex items-center gap-2.5">
          {apiContext && (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.06] text-[11px] font-normal text-zinc-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/80" />
              {apiContext.weather} · {apiContext.timeOfDay}
            </span>
          )}
          <button
            onClick={onRefresh}
            disabled={isLoading || !mood}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-normal text-zinc-400 hover:text-zinc-100 bg-white/[0.03] hover:bg-white/[0.06] disabled:opacity-35 transition-all border border-white/[0.07]"
            title="Get fresh recommendations"
          >
            <RotateCcw size={12} className={cn(isLoading && "animate-spin")} />
            Refresh
          </button>
        </div>
      </div>

      <div className="bg-white/[0.025] backdrop-blur-xl border border-white/[0.06] rounded-2xl p-4 space-y-3.5">
        <div className="flex flex-wrap items-center gap-2">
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
          className="flex items-center gap-2 pt-3 border-t border-white/[0.05]"
        >
          <div className="relative flex-1">
            <Sparkles
              size={13}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-rose-300/70"
            />
            <input
              type="text"
              value={vibeInput}
              onChange={(e) => setVibeInput(e.target.value)}
              maxLength={80}
              placeholder="Refine with a custom vibe (e.g., 90s sci-fi, cozy cafe, upbeat)..."
              className="w-full pl-9 pr-8 py-2 text-xs md:text-sm font-normal bg-white/[0.03] border border-white/[0.07] rounded-full text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-rose-300/40 transition-colors"
            />
            {(vibeInput || customVibe) && (
              <button
                type="button"
                onClick={() => {
                  setVibeInput("");
                  onCustomVibeApply("");
                }}
                aria-label="Clear custom vibe"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
              >
                <X size={13} />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={isLoading || (!vibeInput.trim() && !customVibe)}
            className="px-4 py-2 rounded-full text-xs font-normal bg-white/[0.08] text-zinc-200 border border-white/[0.1] hover:bg-white/[0.14] disabled:opacity-35 transition-all shrink-0"
          >
            Apply
          </button>
        </form>
      </div>
    </motion.section>
  );
};

export default MoodSection;
