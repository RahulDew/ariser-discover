import React, { useRef } from "react";
import { FaArrowLeft, FaCheck, FaMoon, FaRocket, FaSun } from "react-icons/fa";
import { THEMES, useAppStore } from "../../store/useAppStore";
import { gsap, useGSAP, prefersReducedMotion } from "../../lib/motion";
import { SearchTypesArtworkSvg } from "./svg/OnboardingSvgs";

interface ThemeStepProps {
  onBack: () => void;
  onFinish: () => void;
}

export default function ThemeStep({ onBack, onFinish }: ThemeStepProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { themeId, mode, setTheme, toggleMode } = useAppStore();
  const activeTheme = THEMES[themeId] || THEMES.apricot;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        "[data-gsap='theme-header']",
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, clearProps: "transform" },
      ).fromTo(
        "[data-gsap='theme-swatch']",
        { y: 12, opacity: 0, scale: 0.96 },
        { y: 0, opacity: 1, scale: 1, duration: 0.36, stagger: 0.04, clearProps: "transform" },
        "-=0.2",
      );
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className="space-y-5">
      <div className="text-center max-w-2xl mx-auto space-y-2.5">
        <div
          data-gsap="theme-header"
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-theme-accent/10 border border-theme-accent/25 text-theme-accent text-[11px] font-bold uppercase tracking-widest"
        >
          <span>Step 3 of 3</span>
          <span className="opacity-40">&bull;</span>
          <span>Color & Tone</span>
        </div>

        <h1
          data-gsap="theme-header"
          className="text-2xl sm:text-4xl font-bold font-serif-lumen text-theme-text leading-tight"
        >
          Choose a palette that <span className="italic text-theme-accent">feels like yours.</span>
        </h1>

        <p data-gsap="theme-header" className="text-xs sm:text-sm text-theme-muted">
          Saved locally in your browser — you can switch themes anytime from the top bar. Currently{" "}
          <span className="font-bold text-theme-text">{activeTheme.name}</span> ({mode}).
        </p>
      </div>

      <div
        data-gsap="theme-header"
        className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-theme-border/35 bg-theme-card/55 backdrop-blur-md px-4 py-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-9 rounded-xl bg-theme-bg/75 border border-theme-border/30 p-1 shrink-0">
            <SearchTypesArtworkSvg className="w-full h-full" />
          </div>
          <div className="min-w-0 text-left">
            <div className="text-xs font-bold font-serif-lumen italic text-theme-text truncate">
              &ldquo;Live specimen &mdash; {activeTheme.name} {mode === "dark" ? "Night" : "Daylight"}&rdquo;
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-[10px] font-semibold">
              <span className="px-2 py-0.5 rounded-full bg-theme-accent text-white">All</span>
              <span className="px-2 py-0.5 rounded-full bg-theme-bg/70 text-theme-muted">Photos</span>
              <span className="px-2 py-0.5 rounded-full bg-theme-bg/70 text-theme-muted">Videos</span>
              <span className="px-2 py-0.5 rounded-full bg-theme-bg/70 text-theme-muted">News</span>
            </div>
          </div>
        </div>

        <div className="inline-flex p-1 bg-theme-bg/80 border border-theme-border/40 rounded-full shadow-xs shrink-0">
          <button
            type="button"
            onClick={() => mode === "dark" && toggleMode()}
            aria-pressed={mode === "light"}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              mode === "light" ? "bg-theme-accent text-white shadow-xs" : "text-theme-muted hover:text-theme-text"
            }`}
          >
            <FaSun className="text-[11px]" />
            <span>Light</span>
          </button>
          <button
            type="button"
            onClick={() => mode === "light" && toggleMode()}
            aria-pressed={mode === "dark"}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              mode === "dark" ? "bg-theme-accent text-white shadow-xs" : "text-theme-muted hover:text-theme-text"
            }`}
          >
            <FaMoon className="text-[11px]" />
            <span>Dark</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {Object.values(THEMES).map((theme) => {
          const isSelected = theme.id === themeId;
          const palette = mode === "dark" ? theme.dark : theme.light;
          return (
            <button
              key={theme.id}
              type="button"
              data-gsap="theme-swatch"
              onClick={() => setTheme(theme.id)}
              aria-pressed={isSelected}
              className={`group text-left p-3 rounded-2xl border transition-all cursor-pointer flex flex-col gap-2.5 ${
                isSelected
                  ? "bg-theme-card border-theme-accent ring-2 ring-theme-accent/25 shadow-md"
                  : "bg-theme-card/45 border-theme-border/35 hover:bg-theme-card/80 hover:-translate-y-0.5"
              }`}
            >
              <div
                style={{ backgroundColor: palette.bg, borderColor: palette.borderColor }}
                className="rounded-xl border p-2.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    style={{ backgroundColor: palette.inputBg, borderColor: palette.borderColor }}
                    className="h-3.5 flex-1 rounded-full border"
                  />
                  <span style={{ backgroundColor: palette.accent }} className="w-3.5 h-3.5 rounded-full shrink-0" />
                </div>
                <div style={{ backgroundColor: palette.cardBg }} className="rounded-lg p-1.5 space-y-1">
                  <div style={{ backgroundColor: palette.accent }} className="h-1.5 w-2/3 rounded-full opacity-90" />
                  <div style={{ backgroundColor: palette.text }} className="h-1 w-4/5 rounded-full opacity-35" />
                </div>
              </div>

              <div className="flex items-start justify-between gap-2 px-0.5">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-theme-text truncate">{theme.name}</div>
                  <div className="text-[10px] text-theme-muted truncate">{theme.description}</div>
                </div>
                {isSelected && (
                  <span className="w-5 h-5 rounded-full bg-theme-accent text-white flex items-center justify-center shrink-0 mt-0.5">
                    <FaCheck className="text-[9px]" />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-theme-border/40 bg-theme-card/50 hover:bg-theme-card text-theme-text text-xs font-bold transition cursor-pointer"
        >
          <FaArrowLeft className="text-[10px]" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={onFinish}
          className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-theme-accent hover:bg-theme-accent-hover text-white text-sm font-bold shadow-lg shadow-theme-accent/25 transition transform hover:-translate-y-0.5 cursor-pointer"
        >
          <span>Start Searching</span>
          <FaRocket className="text-xs" />
        </button>
      </div>
    </div>
  );
}
