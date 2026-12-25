import React from "react";
import { motion } from "motion/react";

const AppBackground = React.memo(() => (
  <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
    {/* Subtle architectural grid matching LandingPage */}
    <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.025)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_70%_at_50%_0%,#000_20%,transparent_100%)]" />

    {/* Deep rose ambient glow */}
    <motion.div
      animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.5, 0.35] }}
      transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      className="absolute -top-[18%] -left-[10%] w-[55%] h-[55%] rounded-full bg-rose-400/15 dark:bg-rose-950/35 blur-[130px] will-change-transform"
    />

    {/* Deep violet ambient glow */}
    <motion.div
      animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.45, 0.3] }}
      transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      className="absolute -top-[10%] -right-[12%] w-[50%] h-[50%] rounded-full bg-purple-400/12 dark:bg-purple-950/35 blur-[140px] will-change-transform"
    />

    {/* Subtle bottom shadow glow */}
    <div className="absolute -bottom-[20%] left-1/2 -translate-x-1/2 w-[65%] h-[40%] rounded-full bg-rose-300/10 dark:bg-indigo-950/25 blur-[130px]" />
  </div>
));

AppBackground.displayName = "AppBackground";

export default AppBackground;
