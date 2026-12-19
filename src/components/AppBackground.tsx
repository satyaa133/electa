import React from "react";
import { motion } from "motion/react";

const AppBackground = React.memo(() => (
  <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
    {/* Subtle architectural grid matching LandingPage */}
    <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.025)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_85%_75%_at_50%_0%,#000_25%,transparent_100%)]" />

    {/* Top-left warm rose ambient glow */}
    <motion.div
      animate={{ scale: [1, 1.08, 1], opacity: [0.6, 0.8, 0.6] }}
      transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      className="absolute -top-[18%] -left-[10%] w-[55%] h-[55%] rounded-full bg-rose-400/20 dark:bg-rose-500/12 blur-[120px]"
    />

    {/* Top-right cool violet ambient glow */}
    <motion.div
      animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.75, 0.5] }}
      transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      className="absolute -top-[10%] -right-[12%] w-[50%] h-[50%] rounded-full bg-purple-400/15 dark:bg-purple-600/12 blur-[130px]"
    />

    {/* Soft bottom glow */}
    <div className="absolute -bottom-[20%] left-1/2 -translate-x-1/2 w-[65%] h-[40%] rounded-full bg-rose-300/10 dark:bg-indigo-600/8 blur-[120px]" />
  </div>
));

AppBackground.displayName = "AppBackground";

export default AppBackground;
