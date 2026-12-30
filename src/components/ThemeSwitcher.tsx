import React, { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { FaCheck, FaChevronDown, FaMoon, FaSlidersH, FaSun } from "react-icons/fa";
import { THEMES, useAppStore } from "../store/useAppStore";

interface ThemeSwitcherProps {
  /** Compact mode hides the theme name on narrow viewports (e.g. sticky SearchHeader). */
  compact?: boolean;
  /** Shows full theme name label on all screen sizes (e.g. Home floating capsule). */
  showThemeName?: boolean;
}

/** Unified glassmorphic theme capsule with inline Light/Dark toggle and live 8-theme popover picker. */
export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  compact = false,
  showThemeName = false,
}) => {
  const { themeId, mode, setTheme, toggleMode } = useAppStore();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const activeTheme = THEMES[themeId] || THEMES.apricot;
  const activePalette = mode === "dark" ? activeTheme.dark : activeTheme.light;

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative flex-shrink-0 z-40">
      <div className="inline-flex items-center p-1 rounded-full bg-theme-card/70 backdrop-blur-xl ring-1 ring-inset ring-theme-border/35 shadow-xs">
        {/* Theme picker trigger */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label={`Choose color theme (${activeTheme.name})`}
          title={`Theme: ${activeTheme.name}`}
          className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full hover:bg-theme-accent/10 text-theme-text text-xs font-bold transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
        >
          <span className="relative flex items-center flex-shrink-0" aria-hidden="true">
            <span
              style={{ backgroundColor: activePalette.cardBg }}
              className="w-3.5 h-3.5 rounded-full ring-1 ring-black/10 dark:ring-white/15"
            />
            <span
              style={{ backgroundColor: activePalette.accent }}
              className="w-3.5 h-3.5 rounded-full -ml-1.5 ring-1 ring-white/80 dark:ring-black/50"
            />
          </span>

          {(showThemeName || !compact) && (
            <span className={compact ? "hidden sm:inline font-bold" : "font-bold"}>
              {activeTheme.name}
            </span>
          )}

          <FaChevronDown
            className={`text-[9px] text-theme-muted transition-transform duration-200 ${
              open ? "rotate-180 text-theme-accent" : ""
            }`}
          />
        </button>

        <span className="w-px h-4 bg-theme-border/40 mx-0.5" aria-hidden="true" />

        {/* Light / Dark mode toggle */}
        <button
          type="button"
          onClick={toggleMode}
          aria-label={mode === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          title={mode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          className="w-7 h-7 md:w-8 md:h-8 rounded-full hover:bg-theme-accent/15 text-theme-text flex items-center justify-center transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
        >
          {mode === "dark" ? (
            <FaSun className="text-amber-400 text-xs" />
          ) : (
            <FaMoon className="text-theme-accent text-xs" />
          )}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Theme Switcher"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 520, damping: 34 }}
            className="absolute right-0 mt-2 w-72 rounded-2xl bg-theme-bg/95 backdrop-blur-2xl ring-1 ring-inset ring-theme-border/45 shadow-2xl p-3 z-50 origin-top-right select-none"
          >
            {/* Header & inline Light/Dark segment */}
            <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-theme-border/35">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-theme-muted pl-1">
                Palette
              </span>
              <div className="inline-flex items-center p-0.5 rounded-full bg-theme-card/80 ring-1 ring-inset ring-theme-border/35 text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => {
                    if (mode !== "light") toggleMode();
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full transition-colors ${
                    mode === "light" ? "bg-theme-accent text-white shadow-2xs" : "text-theme-muted hover:text-theme-text"
                  }`}
                >
                  <FaSun className="text-[9px]" />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (mode !== "dark") toggleMode();
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full transition-colors ${
                    mode === "dark" ? "bg-theme-accent text-white shadow-2xs" : "text-theme-muted hover:text-theme-text"
                  }`}
                >
                  <FaMoon className="text-[9px]" />
                  <span>Dark</span>
                </button>
              </div>
            </div>

            {/* 2x4 miniature theme swatches */}
            <div className="grid grid-cols-2 gap-1.5">
              {Object.values(THEMES).map((theme) => {
                const isSelected = theme.id === activeTheme.id;
                const p = mode === "dark" ? theme.dark : theme.light;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setTheme(theme.id)}
                    style={{
                      backgroundColor: p.bg,
                      color: p.text,
                      boxShadow: isSelected ? `0 0 0 2px ${p.accent}` : undefined,
                    }}
                    className={`group relative flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl ring-1 ring-inset ring-theme-border/30 text-left transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] ${
                      isSelected ? "ring-0" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        style={{ backgroundColor: p.accent }}
                        className="w-3.5 h-3.5 rounded-full flex-shrink-0 ring-1 ring-black/10 dark:ring-white/15"
                      />
                      <div className="min-w-0">
                        <span
                          style={{ fontFamily: theme.uiFontFamily }}
                          className="block text-xs font-bold truncate leading-tight"
                        >
                          {theme.name}
                        </span>
                        <span
                          style={{ fontFamily: theme.fontFamily, color: p.mutedText }}
                          className="block text-[10px] italic truncate leading-none mt-0.5"
                        >
                          Discover
                        </span>
                      </div>
                    </div>
                    {isSelected && (
                      <FaCheck
                        style={{ color: p.accent }}
                        className="text-[10px] flex-shrink-0"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Full Theme Studio Link */}
            <div className="mt-2.5 pt-2 border-t border-theme-border/35 flex justify-end">
              <Link
                to="/customize"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-theme-accent hover:underline px-1.5 py-0.5 rounded-md"
              >
                <FaSlidersH className="text-[9px]" />
                <span>Open Theme Studio →</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
