import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { LOADING_ITEMS } from "../constants";

const LoadingText = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % LOADING_ITEMS.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative w-12 h-12 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={LOADING_ITEMS[index].text}
            initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 1.5, rotate: 20 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="text-zinc-900 dark:text-white"
          >
            {React.createElement(LOADING_ITEMS[index].icon, {
              size: 32,
              className: "stroke-[1.5px]",
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="h-4 overflow-hidden relative w-full flex justify-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={LOADING_ITEMS[index].text}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5 }}
            className="font-mono text-[10px] md:text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400"
          >
            {LOADING_ITEMS[index].text}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default LoadingText;
