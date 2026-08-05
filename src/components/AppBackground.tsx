import React from "react";
import { motion } from "motion/react";
import { BACKGROUND_ANIMATIONS } from "../constants";

const AppBackground = React.memo(() => (
  <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
    {BACKGROUND_ANIMATIONS.map((c, i) => (
      <motion.div
        key={i}
        animate={{ scale: c.scale, x: c.x, y: c.y }}
        transition={{ duration: c.duration, repeat: Infinity, ease: "easeInOut" }}
        className={c.className}
      />
    ))}
  </div>
));

AppBackground.displayName = "AppBackground";

export default AppBackground;
