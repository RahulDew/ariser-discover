import React, { useState, useEffect, useRef } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { useAppStore } from "../store/useAppStore";
import { FaSearch, FaTimes, FaArrowLeft, FaGlobe, FaSun, FaMoon, FaPalette } from "react-icons/fa";
import { Brand } from "./Brand";
import { motion, AnimatePresence } from "framer-motion";

interface SearchHeaderProps {
  type: string;
  inputVal: string;
  setInputVal: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  scrapeMode: boolean;
  setScrapeMode: (val: boolean) => void;
}

export const SearchHeader: React.FC<SearchHeaderProps> = ({
  type,
  inputVal,
  setInputVal,
  onSubmit,
  scrapeMode,
  setScrapeMode,
}) => {
  const router = useRouter();
  const mode = useAppStore((state) => state.mode);
  const toggleMode = useAppStore((state) => state.toggleMode);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const trimmed = inputVal.trim();
    if (!trimmed) {
      setSuggestions([]);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const data = await res.json();
        setSuggestions(Array.isArray(data?.[1]) ? data[1] : []);
      } catch {
        // Ignore abort or cross-origin restrictions cleanly
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [inputVal]);

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const active = document.activeElement as HTMLElement | null;
      const tag = active?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || active?.isContentEditable) {
        return;
      }
      if (document.querySelector('[role="dialog"]')) return;
      e.preventDefault();
      const target = window.innerWidth >= 768 ? desktopInputRef.current : mobileInputRef.current;
      target?.focus();
      target?.select();
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, []);

  const renderSwitcherPill = (isMobile: boolean) => {
    const layoutId = isMobile ? "activeHeaderTabMobile" : "activeHeaderTabDesktop";
    return (
      <div className="flex p-0.5 bg-theme-card/80 border border-theme-border rounded-full shadow-2xs relative flex-shrink-0">
        <button
          type="button"
          onClick={() => setScrapeMode(false)}
          className={`flex-shrink-0 flex items-center justify-center gap-1 px-2 sm:px-3 py-1 rounded-full text-[10px] md:text-xs font-bold transition-colors relative duration-200 z-10 ${
            !scrapeMode ? "text-white" : "text-theme-muted hover:text-theme-text"
          }`}
        >
          {!scrapeMode && (
            <motion.div
              layoutId={layoutId}
              transition={{ type: "spring", stiffness: 550, damping: 36 }}
              className="absolute inset-0 bg-theme-accent rounded-full -z-10 shadow-xs"
            />
          )}
          <FaSearch className="text-[9px] md:text-[10px]" />
          <span>Search</span>
        </button>

        <button
          type="button"
          onClick={() => setScrapeMode(true)}
          className={`flex-shrink-0 flex items-center justify-center gap-1 px-2 sm:px-3 py-1 rounded-full text-[10px] md:text-xs font-bold transition-colors relative duration-200 z-10 ${
            scrapeMode ? "text-white" : "text-theme-muted hover:text-theme-text"
          }`}
        >
          {scrapeMode && (
            <motion.div
              layoutId={layoutId}
              transition={{ type: "spring", stiffness: 550, damping: 36 }}
              className="absolute inset-0 bg-theme-accent rounded-full -z-10 shadow-xs"
            />
          )}
          <FaGlobe className="text-[9px] md:text-[10px]" />
          <span>Scrape</span>
        </button>
      </div>
    );
  };

  const renderSearchForm = (isMobile: boolean) => (
    <form
      className={isMobile ? "w-full" : "w-full max-w-2xl flex-grow"}
      onSubmit={(e) => {
        setShowDropdown(false);
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        onSubmit(e);
      }}
    >
      <div className="relative group flex items-center">
        <div className="relative flex items-center gap-1.5 w-full py-1 pl-3 sm:pl-4 pr-1 rounded-full border border-theme-border bg-theme-input shadow-xs group-hover:border-theme-accent/50 focus-within:border-theme-accent focus-within:shadow-md transition-all duration-200 min-w-0">
          <input
            ref={isMobile ? mobileInputRef : desktopInputRef}
            type="text"
            className="flex-1 min-w-0 py-1 bg-transparent text-theme-text placeholder:text-theme-muted/70 outline-none font-medium text-xs sm:text-sm"
            placeholder={scrapeMode ? "Enter URL to scrape..." : isMobile ? "Search softly..." : "Search the web softly...  (press /)"}
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onFocus={() => setShowDropdown(true)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setShowDropdown(false);
            }}
            onBlur={() => setTimeout(() => setShowDropdown(false), 180)}
          />

          {inputVal && (
            <button
              type="button"
              onClick={() => setInputVal("")}
              aria-label="Clear search query"
              className="flex-shrink-0 text-theme-muted hover:text-theme-text hover:bg-theme-card rounded-full transition p-1.5"
            >
              <FaTimes className="text-2xs" />
            </button>
          )}

          {renderSwitcherPill(isMobile)}
        </div>

        <AnimatePresence>
          {showDropdown && suggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.99 }}
              transition={{ type: "spring", stiffness: 550, damping: 36 }}
              className="absolute top-[112%] left-0 right-0 border border-theme-border bg-theme-card/95 backdrop-blur-xl rounded-2xl shadow-xl z-50 overflow-hidden py-1.5 select-none origin-top"
            >
              {suggestions.slice(0, 7).map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setInputVal(item);
                    setShowDropdown(false);
                    router.navigate({
                      to: "/search",
                      search: {
                        q: item.trim(),
                        type,
                      },
                    });
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-theme-accent/10 hover:text-theme-accent text-xs sm:text-sm text-theme-text font-semibold transition-colors duration-150 flex items-center gap-3"
                >
                  <FaSearch className="text-[10px] text-theme-accent/70 flex-shrink-0" />
                  <span className="truncate">{item}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </form>
  );

  const renderQuickThemeControls = () => (
    <div className="flex items-center gap-1.5 flex-shrink-0">
      <button
        type="button"
        onClick={toggleMode}
        aria-label={mode === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        title={mode === "dark" ? "Light Mode" : "Dark Mode"}
        className="w-8 h-8 md:w-9 md:h-9 rounded-full border border-theme-border bg-theme-card/60 hover:bg-theme-accent/10 hover:border-theme-accent/50 text-theme-text flex items-center justify-center transition-all duration-150"
      >
        {mode === "dark" ? (
          <FaSun className="text-amber-400 text-xs" />
        ) : (
          <FaMoon className="text-theme-accent text-xs" />
        )}
      </button>

      <Link
        to="/customize"
        aria-label="Customize theme"
        title="Customize Theme"
        className="w-8 h-8 md:w-9 md:h-9 rounded-full border border-theme-border bg-theme-card/60 hover:bg-theme-accent/10 hover:border-theme-accent/50 text-theme-accent flex items-center justify-center transition-all duration-150"
      >
        <FaPalette className="text-xs" />
      </Link>
    </div>
  );

  return (
    <header className="border-b border-theme-border bg-theme-bg/90 backdrop-blur-xl sticky top-0 z-50 px-3 sm:px-4 py-2.5 md:px-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        <div className="flex md:hidden flex-col gap-2 w-full">
          <div className="flex items-center justify-between gap-2 w-full">
            <div className="flex items-center gap-2 min-w-0">
              <Link
                to="/"
                className="p-1.5 text-theme-muted hover:text-theme-text hover:bg-theme-card rounded-full transition duration-150 flex-shrink-0"
                title="Go back to Home"
              >
                <FaArrowLeft className="text-xs" />
              </Link>
              <Link to="/" className="truncate pr-1.5 focus-visible:outline-none">
                <Brand size="sm" />
              </Link>
            </div>
            {renderQuickThemeControls()}
          </div>

          <div className="w-full min-w-0">{renderSearchForm(true)}</div>
        </div>

        <div className="hidden md:flex items-center justify-between gap-6 w-full">
          <div className="flex items-center gap-3 flex-shrink-0">
            <Link
              to="/"
              className="p-2 text-theme-muted hover:text-theme-text hover:bg-theme-card rounded-full transition duration-150"
              title="Go back to Home"
            >
              <FaArrowLeft className="text-sm" />
            </Link>
            <Link to="/" className="focus-visible:outline-none">
              <Brand size="sm" />
            </Link>
          </div>

          <div className="flex items-center gap-3 flex-grow justify-end max-w-2xl">
            {renderSearchForm(false)}
            {renderQuickThemeControls()}
          </div>
        </div>
      </div>
    </header>
  );
};
