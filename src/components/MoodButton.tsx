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
    whileHover={{ y: -1 }}
    whileTap={{ scale: 0.96 }}
    onClick={onClick}
    className={cn(
      "flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs md:text-sm font-semibold transition-all backdrop-blur-sm",
      isActive
        ? "bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-500/20"
        : "bg-white/60 dark:bg-zinc-800/50 border-zinc-200/70 dark:border-zinc-700/50 text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-600",
    )}
  >
    <mood.icon size={16} />
    <span>{mood.label}</span>
  </motion.button>
);

export default MoodButton;
