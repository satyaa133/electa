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
    transition={{ type: "spring", stiffness: 420, damping: 28 }}
    onClick={onClick}
    className={cn(
      "flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs md:text-sm font-normal transition-colors duration-200",
      isActive
        ? "bg-rose-400/15 text-rose-200 border-rose-300/35"
        : "bg-white/[0.025] border-white/[0.07] text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.05] hover:border-white/[0.12]",
    )}
  >
    <mood.icon size={15} className={cn(isActive ? "text-rose-300" : "text-zinc-500")} />
    <span>{mood.label}</span>
  </motion.button>
);

export default MoodButton;
