import React from "react";
import { motion } from "framer-motion";
import { THEMES, useAppStore } from "../store/useAppStore";

interface AmbientBackdropProps {
  /** Slightly stronger spotlight intensity used on Home hero vs utility routes. */
  variant?: "home" | "subtle";
}

export const AmbientBackdrop: React.FC<AmbientBackdropProps> = ({ variant = "subtle" }) => {
  const themeId = useAppStore((s) => s.themeId);
  const mode = useAppStore((s) => s.mode);
  const activeTheme = THEMES[themeId] || THEMES.apricot;
  const spotlightColor = mode === "dark" ? activeTheme.dark.accentHover : activeTheme.light.accentHover;

  const isHome = variant === "home";

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      <motion.div
        animate={{
          x: [0, 20, -15, 0],
          y: [0, -16, 12, 0],
          scale: isHome ? [1, 1.06, 0.97, 1] : [1, 1.05, 0.98, 1],
        }}
        transition={{
          duration: isHome ? 22 : 25,
          repeat: Infinity,
          repeatType: "mirror" as const,
          ease: "easeInOut",
        }}
        style={{ backgroundColor: spotlightColor, opacity: isHome ? 0.25 : 0.16 }}
        className={
          isHome
            ? "absolute top-[-4%] left-[-4%] w-[28vw] h-[28vw] rounded-full blur-[65px] pointer-events-none select-none transition-colors duration-300 z-0 transform-gpu"
            : "absolute top-[-5%] left-[-5%] w-[35vw] h-[35vw] rounded-full blur-[80px] pointer-events-none select-none z-0 transform-gpu"
        }
      />
      <motion.div
        animate={{
          x: [0, -15, 20, 0],
          y: [0, 12, -16, 0],
          scale: isHome ? [1, 0.97, 1.03, 1] : [1, 0.98, 1.02, 1],
        }}
        transition={{
          duration: isHome ? 26 : 30,
          repeat: Infinity,
          repeatType: "mirror" as const,
          ease: "easeInOut",
        }}
        style={{ backgroundColor: spotlightColor, opacity: isHome ? 0.18 : 0.11 }}
        className={
          isHome
            ? "absolute bottom-[-4%] right-[-4%] w-[24vw] h-[24vw] rounded-full blur-[55px] pointer-events-none select-none transition-colors duration-300 z-0 transform-gpu"
            : "absolute bottom-[-5%] right-[-5%] w-[30vw] h-[30vw] rounded-full blur-[70px] pointer-events-none select-none z-0 transform-gpu"
        }
      />
    </div>
  );
};
