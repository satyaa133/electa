import { motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { cn } from "../lib/utils";
import { MOODS } from "../constants";
import MoodButton from "./MoodButton";

interface MoodSectionProps {
  mood: string | null;
  onMoodSelect: (id: string) => void;
  isLoading: boolean;
  apiContext: { weather: string; timeOfDay: string } | null;
  onRefresh: () => void;
}

const MoodSection = ({
  mood,
  onMoodSelect,
  isLoading,
  apiContext,
  onRefresh,
}: MoodSectionProps) => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
      className="mb-16"
    >
      <div className="flex items-center justify-between mb-8">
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
    </motion.section>
  );
};

export default MoodSection;
