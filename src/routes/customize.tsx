import React from "react";
import { createRoute, useRouter, Link } from "@tanstack/react-router";
import { Route as rootRoute } from "./__root";
import { useAppStore, THEMES, ThemeConfig } from "../store/useAppStore";
import { FaArrowLeft, FaSun, FaMoon, FaCheck, FaPalette } from "react-icons/fa";
import { motion } from "framer-motion";
import Footer from "../components/Footer";

export const customizeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/customize",
  component: CustomizeComponent,
});

function CustomizeComponent() {
  const router = useRouter();
  const { themeId, mode, setTheme, toggleMode } = useAppStore();

  React.useEffect(() => {
    document.title = "Customize Theme - Ariser Discover";
  }, []);

  const activeTheme = THEMES[themeId] || THEMES.apricot;
  const currentAccentHover = mode === "dark" ? activeTheme.dark.accentHover : activeTheme.light.accentHover;

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      router.navigate({ to: "/" });
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.03,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring" as const, stiffness: 450, damping: 32 },
    },
  };

  return (
    <div className="min-h-screen min-h-[100dvh] flex flex-col justify-between relative bg-theme-bg">
      
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <motion.div
          animate={{
            x: [0, 20, -15, 0],
            y: [0, -16, 12, 0],
            scale: [1, 1.05, 0.98, 1],
          }}
          transition={{ duration: 25, repeat: Infinity, repeatType: "mirror" as const, ease: "easeInOut" }}
          style={{ backgroundColor: currentAccentHover, opacity: 0.15 }}
          className="absolute top-[-5%] left-[-5%] w-[35vw] h-[35vw] rounded-full blur-[80px] pointer-events-none select-none z-0 transform-gpu"
        />
        <motion.div
          animate={{
            x: [0, -15, 20, 0],
            y: [0, 12, -16, 0],
            scale: [1, 0.98, 1.02, 1],
          }}
          transition={{ duration: 30, repeat: Infinity, repeatType: "mirror" as const, ease: "easeInOut" }}
          style={{ backgroundColor: currentAccentHover, opacity: 0.1 }}
          className="absolute bottom-[-5%] right-[-5%] w-[30vw] h-[30vw] rounded-full blur-[70px] pointer-events-none select-none z-0 transform-gpu"
        />
      </div>

      <header className="border-b border-theme-border/30 bg-theme-bg/85 backdrop-blur-md sticky top-0 z-40 px-4 py-3.5 md:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button 
            onClick={handleBack} 
            className="p-2 text-theme-text opacity-70 hover:opacity-100 hover:bg-theme-card rounded-full transition duration-200"
            title="Go Back"
          >
            <FaArrowLeft className="text-sm" />
          </button>
          <Link to="/">
            <div className="font-serif-lumen text-lg font-normal tracking-tight italic select-none">
              Ariser <span className="text-theme-accent">Customize</span>
            </div>
          </Link>
          <span className="hidden sm:inline-block text-[10px] font-extrabold uppercase tracking-widest text-theme-muted pl-2 border-l border-theme-border/40 select-none">
            Theme Studio
          </span>
        </div>
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-theme-accent select-none flex items-center gap-1.5">
          <FaPalette />
          <span>8 Curated Themes</span>
        </span>
      </header>

      <main className="flex-grow w-full max-w-5xl mx-auto px-4 py-8 md:py-12 z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          <motion.div variants={itemVariants} className="text-center space-y-3">
            <h1 className="text-3xl md:text-5xl font-bold font-serif-lumen text-theme-text leading-tight">
              Personalize <span className="font-serif-lumen italic text-theme-accent">Your Experience</span>
            </h1>
            <p className="text-sm md:text-base text-theme-text/70 max-w-lg mx-auto font-medium">
              Choose from curated color palettes and typographic pairings synced immediately across your session.
            </p>
          </motion.div>

          <motion.div variants={itemVariants} className="flex justify-center select-none pt-2">
            <div className="flex p-1 bg-theme-card/60 backdrop-blur-md border border-theme-border/35 rounded-full shadow-md relative">
              <button
                type="button"
                aria-pressed={mode === "light"}
                onClick={() => { if (mode === "dark") toggleMode(); }}
                className={`flex items-center justify-center gap-2 px-5 py-2 rounded-full text-xs md:text-sm font-extrabold transition-all relative duration-300 z-10 ${
                  mode === "light" ? "text-white" : "text-theme-text opacity-70 hover:opacity-100"
                }`}
              >
                {mode === "light" && (
                  <motion.div
                    layoutId="activeModeTab"
                    transition={{ type: "spring", stiffness: 550, damping: 36 }}
                    className="absolute inset-0 bg-theme-accent rounded-full -z-10 shadow-sm"
                  />
                )}
                <FaSun className="text-xs" />
                <span>Light Theme</span>
              </button>

              <button
                type="button"
                aria-pressed={mode === "dark"}
                onClick={() => { if (mode === "light") toggleMode(); }}
                className={`flex items-center justify-center gap-2 px-5 py-2 rounded-full text-xs md:text-sm font-extrabold transition-all relative duration-300 z-10 ${
                  mode === "dark" ? "text-white" : "text-theme-text opacity-70 hover:opacity-100"
                }`}
              >
                {mode === "dark" && (
                  <motion.div
                    layoutId="activeModeTab"
                    transition={{ type: "spring", stiffness: 550, damping: 36 }}
                    className="absolute inset-0 bg-theme-accent rounded-full -z-10 shadow-sm"
                  />
                )}
                <FaMoon className="text-xs" />
                <span>Dark Theme</span>
              </button>
            </div>
          </motion.div>

          <hr className="border-theme-border/30" />

          <motion.div variants={itemVariants} className="border border-theme-border/35 bg-theme-card/50 rounded-3xl p-5 md:p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="font-serif-lumen italic text-lg text-theme-text">
                  Ariser Discov<span className="text-theme-accent">e</span>r
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-theme-accent/15 border border-theme-accent/25 text-theme-accent text-[10px] font-extrabold uppercase tracking-wider">
                  Live Preview · {activeTheme.name}
                </span>
              </div>
              <button
                type="button"
                onClick={handleBack}
                className="px-4 py-1.5 rounded-full bg-theme-accent hover:bg-theme-accent-hover text-white text-xs font-bold shadow-xs transition w-fit"
              >
                Apply & Return
              </button>
            </div>
            <div className="rounded-2xl border border-theme-border/35 bg-theme-bg/85 p-4 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-theme-accent text-white text-[11px] font-bold">All</span>
                <span className="px-3 py-1 rounded-full bg-theme-card text-theme-muted text-[11px] font-semibold">Images</span>
                <span className="px-3 py-1 rounded-full bg-theme-card text-theme-muted text-[11px] font-semibold">Maps</span>
              </div>
              <p className="font-serif-lumen text-base md:text-lg font-bold text-theme-accent">
                Discover the web, softly.
              </p>
              <p className="text-xs text-theme-muted leading-relaxed">
                Clean editorial typography paired with balanced contrast across surfaces, borders, and interactive controls.
              </p>
            </div>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5"
          >
            {Object.values(THEMES).map((theme) => {
              const isSelected = theme.id === themeId;
              const palette = mode === "dark" ? theme.dark : theme.light;
              const primaryFontName = theme.fontFamily.split(",")[0].replace(/'/g, "").trim();

              return (
                <button
                  key={theme.id}
                  onClick={() => setTheme(theme.id)}
                  style={{
                    boxShadow: isSelected
                      ? `0 0 0 2px var(--color-accent), 0 12px 28px -8px color-mix(in srgb, var(--color-accent) 28%, transparent)`
                      : undefined,
                  }}
                  className="group relative text-left p-4 bg-theme-card/45 hover:bg-theme-card/75 ring-1 ring-inset ring-theme-border/35 rounded-3xl transition-transform duration-200 hover:-translate-y-0.5 flex flex-col justify-between gap-4 cursor-pointer outline-none"
                >
                  {/* Live miniature UI preview rendered inside the candidate theme's exact tokens */}
                  <div
                    style={{
                      backgroundColor: palette.bg,
                      color: palette.text,
                      borderColor: palette.borderColor,
                    }}
                    className="relative rounded-2xl border p-3.5 space-y-2.5 overflow-hidden select-none shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        style={{
                          backgroundColor: palette.inputBg,
                          borderColor: palette.borderColor,
                          color: palette.mutedText,
                        }}
                        className="flex-1 h-5 rounded-full border px-2.5 flex items-center text-[9px] font-medium truncate"
                      >
                        Search softly...
                      </span>
                      <span
                        style={{ backgroundColor: palette.accent }}
                        className="w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-white"
                      >
                        {isSelected ? <FaCheck className="text-[8px]" /> : <span className="w-1.5 h-1.5 rounded-full bg-white/80" />}
                      </span>
                    </div>

                    <div
                      style={{ backgroundColor: palette.cardBg }}
                      className="rounded-xl p-2.5 space-y-1"
                    >
                      <p
                        style={{ fontFamily: theme.fontFamily, color: palette.accent }}
                        className="text-sm font-bold italic truncate leading-tight"
                      >
                        Ariser Discover
                      </p>
                      <p
                        style={{ fontFamily: theme.uiFontFamily, color: palette.mutedText }}
                        className="text-[10px] font-medium truncate"
                      >
                        Editorial calm &amp; crisp legibility
                      </p>
                    </div>
                  </div>

                  {/* Card footer metadata */}
                  <div className="px-1 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3
                          style={{ fontFamily: theme.fontFamily }}
                          className="text-base font-bold text-theme-text group-hover:text-theme-accent transition-colors leading-tight truncate"
                        >
                          {theme.name}
                        </h3>
                        <p className="text-[11px] text-theme-muted font-medium truncate">
                          {mode === "dark" ? `${theme.name} Night palette` : theme.description}
                        </p>
                      </div>

                      <div className="flex items-center -space-x-1 pt-0.5 flex-shrink-0" aria-hidden="true">
                        <span style={{ backgroundColor: palette.accent }} className="w-3.5 h-3.5 rounded-full ring-1 ring-white/80 dark:ring-black/50" />
                        <span style={{ backgroundColor: palette.cardBg }} className="w-3.5 h-3.5 rounded-full ring-1 ring-white/80 dark:ring-black/50" />
                        <span style={{ backgroundColor: palette.text }} className="w-3.5 h-3.5 rounded-full ring-1 ring-white/80 dark:ring-black/50" />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-theme-border/30 flex items-center justify-between text-[10px] text-theme-muted">
                      <span className="truncate font-semibold">{primaryFontName}</span>
                      <span
                        style={{ fontFamily: theme.fontFamily }}
                        className={`italic font-semibold text-theme-text/80 flex-shrink-0 leading-none ${
                          theme.id === "plum" ? "text-sm" : "text-xs"
                        }`}
                      >
                        Aa Bb
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </motion.div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
