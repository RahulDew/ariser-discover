import React, { useState, useEffect, useRef } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { FaSearch, FaTimes, FaArrowLeft, FaArrowRight, FaGlobe } from "react-icons/fa";
import { Brand } from "./Brand";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { useAppStore } from "../store/useAppStore";
import { fetchAutocompleteSuggestions } from "../lib/autocomplete";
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
  const searchHistory = useAppStore((state) => state.searchHistory);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const trimmed = inputVal.trim();
    if (!trimmed) {
      setSuggestions([]);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      const next = await fetchAutocompleteSuggestions(
        trimmed,
        searchHistory,
        controller.signal
      );
      setSuggestions(next);
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [inputVal, searchHistory]);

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
      searchInputRef.current?.focus();
      searchInputRef.current?.select();
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, []);

  const handleDockSubmit = (e: React.FormEvent) => {
    setShowDropdown(false);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    onSubmit(e);
  };

  return (
    <>
      <header className="border-b border-theme-border/30 bg-theme-bg/85 backdrop-blur-xl sticky top-0 z-40 px-3 sm:px-4 py-2.5 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 w-full">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              to="/"
              className="p-2 text-theme-muted hover:text-theme-text hover:bg-theme-card rounded-full transition duration-150 flex-shrink-0"
              title="Go back to Home"
            >
              <FaArrowLeft className="text-xs sm:text-sm" />
            </Link>
            <Link to="/" className="truncate pr-1.5 focus-visible:outline-none">
              <Brand size="sm" />
            </Link>
          </div>

          <ThemeSwitcher compact />
        </div>
      </header>

      {/* Bottom Floating Glassmorphic Search Dock */}
      <div className="fixed bottom-0 inset-x-0 z-30 px-3 sm:px-6 pt-6 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-[calc(1.5rem+env(safe-area-inset-bottom))] bg-gradient-to-t from-theme-bg via-theme-bg/80 to-transparent pointer-events-none">
        <form
          onSubmit={handleDockSubmit}
          aria-label="Floating search dock"
          className="max-w-3xl mx-auto pointer-events-auto relative"
        >
          <AnimatePresence>
            {showDropdown && suggestions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.99 }}
                transition={{ type: "spring", stiffness: 550, damping: 36 }}
                className="absolute bottom-[calc(100%+10px)] left-0 right-0 border border-theme-border/45 bg-theme-card/95 backdrop-blur-2xl rounded-2xl shadow-2xl z-50 overflow-hidden py-1.5 select-none origin-bottom"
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

          <div className="relative flex items-center gap-2 sm:gap-2.5 w-full py-2.5 sm:py-3 pl-4 sm:pl-6 pr-2 sm:pr-2.5 rounded-full bg-theme-input/95 backdrop-blur-2xl border-[1.5px] border-theme-text/25 ring-1 ring-theme-accent/35 shadow-[0_18px_46px_-8px_rgba(0,0,0,0.45)] hover:border-theme-accent/70 focus-within:border-theme-accent focus-within:ring-2 focus-within:ring-theme-accent/40 transition-all duration-200 min-w-0">
            <span className="text-theme-accent flex-shrink-0 inline-flex" aria-hidden="true">
              {scrapeMode ? <FaGlobe className="text-sm sm:text-base" /> : <FaSearch className="text-sm sm:text-base" />}
            </span>

            <input
              ref={searchInputRef}
              type="text"
              className="flex-1 min-w-0 py-1.5 bg-transparent text-theme-text placeholder:text-theme-muted/75 outline-none focus:outline-none focus-visible:outline-none font-semibold text-sm sm:text-base"
              placeholder={scrapeMode ? "Enter URL to scrape..." : "Search anything...  (press /)"}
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
                className="flex-shrink-0 text-theme-muted hover:text-theme-text hover:bg-theme-card rounded-full transition p-2"
              >
                <FaTimes className="text-xs" />
              </button>
            )}

            <div className="flex p-1 bg-theme-card/90 ring-1 ring-inset ring-theme-border/45 rounded-full relative flex-shrink-0">
              <button
                type="button"
                aria-label="Standard search"
                aria-pressed={!scrapeMode}
                onClick={() => setScrapeMode(false)}
                className={`flex-shrink-0 flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors relative duration-200 z-10 ${
                  !scrapeMode ? "text-white" : "text-theme-muted hover:text-theme-text"
                }`}
              >
                {!scrapeMode && (
                  <motion.div
                    layoutId="activeFloatingDockMode"
                    transition={{ type: "spring", stiffness: 550, damping: 36 }}
                    className="absolute inset-0 bg-theme-accent rounded-full -z-10 shadow-xs"
                  />
                )}
                <FaSearch className="text-[10px]" />
                <span className="hidden sm:inline">Search</span>
              </button>

              <button
                type="button"
                aria-label="Scrape"
                aria-pressed={scrapeMode}
                onClick={() => setScrapeMode(true)}
                className={`flex-shrink-0 flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors relative duration-200 z-10 ${
                  scrapeMode ? "text-white" : "text-theme-muted hover:text-theme-text"
                }`}
              >
                {scrapeMode && (
                  <motion.div
                    layoutId="activeFloatingDockMode"
                    transition={{ type: "spring", stiffness: 550, damping: 36 }}
                    className="absolute inset-0 bg-theme-accent rounded-full -z-10 shadow-xs"
                  />
                )}
                <FaGlobe className="text-[10px]" />
                <span className="hidden sm:inline">Scrape</span>
              </button>
            </div>

            <button
              type="submit"
              aria-label={scrapeMode ? "Scrape webpage" : "Run search"}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-theme-accent hover:bg-theme-accent-hover text-white flex items-center justify-center shadow-md shadow-theme-accent/25 transition flex-shrink-0"
            >
              <FaArrowRight className="text-sm" />
            </button>
          </div>
        </form>
      </div>
    </>
  );
};
