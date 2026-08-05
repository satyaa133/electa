import React from "react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

interface MoodButtonProps {
  mood: {
    id: string;
    label: string;
    icon: React.ElementType;
    color: string;
  };
  isActive: boolean;
  onClick: () => void;
  key?: string;
}

const MoodButton = ({ mood, isActive, onClick }: MoodButtonProps) => (
  <motion.button
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    className={cn(
      "flex flex-col items-center justify-center p-4 rounded-2xl border transition-all backdrop-blur-sm",
      isActive
        ? cn(mood.color, "shadow-lg shadow-rose-500/10")
        : "bg-white/30 dark:bg-zinc-800/30 border-white/10 dark:border-zinc-700/20 text-zinc-400 dark:text-zinc-500 hover:bg-white/50 dark:hover:bg-zinc-800/50",
    )}
  >
    <mood.icon size={32} className="mb-2" />
    <span className="text-sm font-bold">{mood.label}</span>
  </motion.button>
);

export default MoodButton;
