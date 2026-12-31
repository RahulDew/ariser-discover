import React, { useState, useEffect, useRef } from "react";
import { createRoute, useRouter } from "@tanstack/react-router";
import { Route as rootRoute } from "./__root";
import { useAppStore } from "../store/useAppStore";
import { AmbientBackdrop } from "../components/AmbientBackdrop";
import { FaSearch, FaHistory, FaTimes, FaGlobe } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { Brand } from "../components/Brand";
import Footer from "../components/Footer";
import { ThemeSwitcher } from "../components/ThemeSwitcher";
import { useAutocompleteDropdown } from "../hooks/useAutocompleteDropdown";
import { isLikelyUrl } from "../lib/url";
import { useMotionCapabilities } from "../lib/motion";

export const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomeComponent,
});

export function HomeComponent() {
  const router = useRouter();
  const { reducedMotion, finePointer } = useMotionCapabilities();
  const searchHistory = useAppStore((s) => s.searchHistory);
  const clearHistory = useAppStore((s) => s.clearHistory);
  const removeFromHistory = useAppStore((s) => s.removeFromHistory);
  const hasCompletedOnboarding = useAppStore((s) => s.hasCompletedOnboarding);
  const [localSearch, setLocalSearch] = useState("");
  const [scrapeMode, setScrapeMode] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [dropdownMaxHeight, setDropdownMaxHeight] = useState(280);
  const mainRef = useRef<HTMLElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const isDropdownPointerRef = useRef(false);

  useEffect(() => {
    if (!hasCompletedOnboarding) {
      router.navigate({ to: "/get-started", replace: true });
    }
  }, [hasCompletedOnboarding, router]);

  useEffect(() => {
    document.title = "Ariser Discover - Search softly";
  }, []);

  const isValidationError =
    scrapeMode && localSearch.trim().length > 0 && !isLikelyUrl(localSearch);

  const {
    suggestions,
    showDropdown,
    handleInputFocus,
    handleInputBlur,
    closeDropdown,
  } = useAutocompleteDropdown({
    query: localSearch,
    searchHistory,
    disabled: isLikelyUrl(localSearch),
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
     e.preventDefault();
     if (!localSearch.trim() || isValidationError) return;
     setIsSearchFocused(false);
     closeDropdown();
     if (document.activeElement instanceof HTMLElement) {
       document.activeElement.blur();
     }
     executeSearch(localSearch.trim());
   };

  const executeSearch = (query: string) => {
    router.navigate({
      to: "/search",
      search: {
        q: query,
        type: "search",
        scrape: scrapeMode,
      },
    });
  };

  useEffect(() => {
    if (typeof window === "undefined" || (!isSearchFocused && !showDropdown)) return;

    const updateDropdownSpace = () => {
      const rect = searchBoxRef.current?.getBoundingClientRect();
      if (!rect) return;
      const vv = window.visualViewport;
      const visibleBottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
      setDropdownMaxHeight(Math.max(120, Math.min(300, Math.floor(visibleBottom - rect.bottom - 14))));
    };

    const onOutsidePointerDown = (e: PointerEvent) => {
      if (!searchBoxRef.current?.contains(e.target as Node | null)) {
        isDropdownPointerRef.current = false;
        setIsSearchFocused(false);
        closeDropdown();
      }
    };

    let resetTimerId: number | undefined;
    const clearDropdownPointer = () => {
      window.clearTimeout(resetTimerId);
      resetTimerId = window.setTimeout(() => {
        isDropdownPointerRef.current = false;
      }, 0);
    };

    const rafId = requestAnimationFrame(updateDropdownSpace);
    const vv = window.visualViewport;
    const mainEl = mainRef.current;
    vv?.addEventListener("resize", updateDropdownSpace);
    vv?.addEventListener("scroll", updateDropdownSpace);
    window.addEventListener("resize", updateDropdownSpace);
    mainEl?.addEventListener("transitionend", updateDropdownSpace);
    document.addEventListener("pointerdown", onOutsidePointerDown);
    window.addEventListener("pointerup", clearDropdownPointer);
    window.addEventListener("pointercancel", clearDropdownPointer);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(resetTimerId);
      vv?.removeEventListener("resize", updateDropdownSpace);
      vv?.removeEventListener("scroll", updateDropdownSpace);
      window.removeEventListener("resize", updateDropdownSpace);
      mainEl?.removeEventListener("transitionend", updateDropdownSpace);
      document.removeEventListener("pointerdown", onOutsidePointerDown);
      window.removeEventListener("pointerup", clearDropdownPointer);
      window.removeEventListener("pointercancel", clearDropdownPointer);
    };
  }, [isSearchFocused, showDropdown, suggestions.length, closeDropdown]);

  const searchChips = [
    { label: "kyoto in spring", value: "kyoto in spring" },
    { label: "matcha latte", value: "matcha latte" },
    { label: "sourdough starter", value: "sourdough starter" },
    { label: "cabin in catskills", value: "cabin in catskills" },
    { label: "film photography", value: "film photography" },
  ];

  const scrapeChips = [
    { label: "wikipedia · Thor", value: "https://en.wikipedia.org/wiki/Thor_(2011_film)" },
    { label: "imdb · Thor (2011)", value: "https://www.imdb.com/title/tt0800369/" },
    { label: "react · v19 Release", value: "https://react.dev/blog/2024/12/05/react-19" },
    { label: "nasa · James Webb", value: "https://science.nasa.gov/mission/webb/" },
  ];

  const suggestionChips = scrapeMode ? scrapeChips : searchChips;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.03,
        delayChildren: 0.01,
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

  if (!hasCompletedOnboarding) {
    return null;
  }

  return (
    <div className="min-h-screen min-h-[100dvh] flex flex-col justify-between items-center relative bg-theme-bg">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-8 pt-4 flex items-center justify-end z-30">
        <ThemeSwitcher showThemeName />
      </div>

      <AmbientBackdrop variant="home" />

      <motion.main 
        ref={mainRef}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className={`flex flex-col items-center text-center w-full px-4 z-10 scroll-mt-1 transition-[padding,margin] duration-200 ${
          isSearchFocused
            ? "justify-start pt-1 pb-6 mt-1 mb-auto md:justify-center md:py-8 md:my-auto"
            : "justify-center py-8 my-auto"
        }`}
      >
        <h1 className="sr-only">Ariser Discover</h1>
        <motion.div
          variants={itemVariants}
          className={`flex items-start justify-start gap-3 relative transition-all duration-200 ${
            isSearchFocused ? "mb-1 md:mb-3 scale-90 md:scale-100 origin-bottom" : "mb-3"
          }`}
        >
          <Brand size="xl" className="drop-shadow-[0_4px_16px_rgb(var(--rgb-accent)/0.15)] hidden md:inline-block" />
          <Brand size="lg" className="drop-shadow-[0_4px_16px_rgb(var(--rgb-accent)/0.15)] md:hidden" />
        </motion.div>

        <motion.p 
          variants={itemVariants}
          className={`font-editorial italic text-theme-text opacity-70 select-none transition-all duration-200 ${
            isSearchFocused ? "text-sm md:text-lg mb-3 md:mb-8" : "text-base md:text-lg mb-8"
          }`}
        >
          Discover the web, softly.
        </motion.p>
        
        <motion.form 
          variants={itemVariants}
          className="w-full max-w-xl mb-4 md:mb-6" 
          onSubmit={handleSearchSubmit}
        >
          <div
            ref={searchBoxRef}
            onBlur={(e) => {
              if (
                isDropdownPointerRef.current ||
                searchBoxRef.current?.contains(e.relatedTarget as Node | null)
              ) {
                return;
              }
              setIsSearchFocused(false);
              handleInputBlur();
            }}
            className="relative group"
          >
            <div className="absolute -inset-0.5 bg-theme-accent rounded-full blur opacity-10 group-hover:opacity-20 group-focus-within:opacity-30 transition duration-300" />
            
            <div className="absolute left-4 md:left-5 top-1/2 -translate-y-1/2 text-theme-text opacity-40 select-none pointer-events-none">
              <FaSearch className="text-xs md:text-base" />
            </div>

            <input
              type="text"
              placeholder={scrapeMode ? "Enter URL to scrape..." : "Search the web"}
              className={`relative w-full py-2.5 pl-10 pr-[100px] md:py-4 md:pl-12 md:pr-[120px] rounded-full border bg-theme-input text-theme-text shadow-lg outline-none focus:outline-none focus-visible:outline-none transition-all duration-300 text-sm md:text-lg font-medium ${
                isValidationError 
                  ? "border-red-500/60 focus:border-red-500 focus:shadow-[0_0_15px_rgba(239,68,68,0.15)]" 
                  : "border-theme-border/45 focus:border-theme-accent/70 focus:shadow-[0_8px_30px_rgba(0,0,0,0.03)]"
              }`}
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              onFocus={() => {
                setIsSearchFocused(true);
                handleInputFocus();
                const viewportWidth = window.visualViewport?.width ?? window.innerWidth;
                if (viewportWidth < 768) {
                  requestAnimationFrame(() => {
                    mainRef.current?.scrollIntoView({
                      behavior: reducedMotion ? "auto" : "smooth",
                      block: "start",
                    });
                  });
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  closeDropdown();
                  setIsSearchFocused(false);
                  e.currentTarget.blur();
                }
              }}
              autoFocus={finePointer}
            />

            <button 
              type="submit" 
              disabled={isValidationError}
              className="absolute right-1.5 md:right-2 top-1/2 -translate-y-1/2 px-3.5 py-1.5 md:px-5 md:py-2 bg-theme-accent hover:bg-theme-accent-hover text-white font-extrabold rounded-full hover:scale-103 active:scale-97 shadow-sm transition-all duration-200 text-xs md:text-sm disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:active:scale-100 flex items-center gap-1 md:gap-1.5"
            >
              <FaSearch className="text-[10px] md:text-xs" />
              <span>Search</span>
            </button>

            <AnimatePresence>
              {showDropdown && suggestions.length > 0 && !isValidationError && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.99 }}
                  transition={{ type: "spring", stiffness: 550, damping: 36 }}
                  style={{ maxHeight: `${dropdownMaxHeight}px` }}
                  onPointerDown={() => {
                    isDropdownPointerRef.current = true;
                  }}
                  className="absolute top-[110%] left-0 right-0 border border-theme-border/40 bg-theme-card/95 backdrop-blur-md rounded-2xl md:rounded-3xl shadow-lg z-50 overflow-y-auto overscroll-contain touch-pan-y py-1.5 md:py-2.5 select-none origin-top"
                >
                  {suggestions.slice(0, 7).map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        isDropdownPointerRef.current = false;
                        setLocalSearch(item);
                        setIsSearchFocused(false);
                        closeDropdown();
                        executeSearch(item);
                      }}
                      className="w-full text-left px-4 md:px-6 py-2 md:py-2.5 hover:bg-theme-accent/10 hover:text-theme-accent text-xs md:text-sm text-theme-text font-bold transition-colors duration-150 flex items-center gap-2.5 md:gap-3.5"
                    >
                      <FaSearch className="text-[9px] md:text-[10px] opacity-40 text-theme-accent" />
                      <span>{item}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {isValidationError && (
            <div className="text-red-500 text-xs font-bold mt-4 pl-4 text-left select-none">
              Please enter a valid URL (e.g., https://example.com) to use the scraper
            </div>
          )}
        </motion.form>

        <motion.div
          variants={itemVariants}
          className="flex flex-col items-center gap-2 md:gap-3 mb-6 md:mb-8 select-none"
        >
          <div className="flex p-0.5 md:p-1 bg-theme-card/60 backdrop-blur-md border border-theme-border/35 rounded-full shadow-md relative">
            <button
              type="button"
              aria-pressed={!scrapeMode}
              onClick={() => setScrapeMode(false)}
              className={`flex items-center gap-1.5 md:gap-2 px-4 py-1.5 md:px-5 md:py-2 rounded-full text-xs md:text-sm font-extrabold transition-all relative duration-150 z-10 ${
                !scrapeMode ? "text-white" : "text-theme-text opacity-70 hover:opacity-100"
              }`}
            >
              {!scrapeMode && (
                <motion.div
                  layoutId="activeHomeTab"
                  transition={{ type: "spring", stiffness: 550, damping: 36 }}
                  className="absolute inset-0 bg-theme-accent rounded-full -z-10 shadow-sm"
                />
              )}
              <FaSearch className="text-[10px] md:text-xs" />
              <span>
                <span className="hidden md:inline">Standard Search</span>
                <span className="inline md:hidden">Search</span>
              </span>
            </button>

            <button
              type="button"
              aria-pressed={scrapeMode}
              onClick={() => setScrapeMode(true)}
              className={`flex items-center gap-1.5 md:gap-2 px-4 py-1.5 md:px-5 md:py-2 rounded-full text-xs md:text-sm font-extrabold transition-all relative duration-150 z-10 ${
                scrapeMode ? "text-white" : "text-theme-text opacity-70 hover:opacity-100"
              }`}
            >
              {scrapeMode && (
                <motion.div
                  layoutId="activeHomeTab"
                  transition={{ type: "spring", stiffness: 550, damping: 36 }}
                  className="absolute inset-0 bg-theme-accent rounded-full -z-10 shadow-sm"
                />
              )}
              <FaGlobe className="text-[10px] md:text-xs" />
              <span>
                <span className="hidden md:inline">Deep Reader Scraper</span>
                <span className="inline md:hidden">Scrape</span>
              </span>
            </button>
          </div>

          <p className="text-[10px] md:text-xs text-theme-text/50 font-medium h-4 transition-all duration-300">
            {scrapeMode 
              ? "Deep Reader — Extract clean Markdown, Schema facts, outline & links." 
              : "Search the web — All, Images, Videos & More."}
          </p>
        </motion.div>

        <motion.div 
          variants={itemVariants}
          className="flex flex-col items-center gap-2 md:gap-2.5 mb-6 md:mb-8 select-none"
        >
          <span className="text-3xs uppercase tracking-widest font-extrabold text-theme-text opacity-50">
            TRY
          </span>
          <div className="flex flex-wrap gap-1.5 md:gap-2 justify-center max-w-md">
            {suggestionChips.map((chip, index) => (
              <button
                key={index}
                onClick={() => executeSearch(chip.value)}
                className="px-3 py-1 md:px-4 md:py-1.5 bg-theme-card/40 hover:bg-theme-accent/15 border border-theme-border/40 hover:border-theme-accent/55 text-theme-text hover:text-theme-accent rounded-full text-[10px] md:text-xs font-semibold shadow-2xs transition-all duration-150 hover:scale-102 active:scale-98"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </motion.div>

        <AnimatePresence>
          {searchHistory.length > 0 && (
            <motion.div 
              variants={itemVariants}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl bg-theme-card/40 border border-theme-border/35 backdrop-blur-md rounded-2xl p-3 md:p-4 shadow-sm mb-6 md:mb-8"
            >
              <div className="flex items-center justify-between text-[9px] md:text-[10px] font-extrabold uppercase tracking-widest text-theme-text opacity-45 mb-2.5 md:mb-3 px-1 select-none">
                <span className="flex items-center gap-1.5"><FaHistory className="text-theme-accent" /> RECENT</span>
                <button 
                  onClick={clearHistory}
                  className="text-red-600/80 dark:text-red-400/90 hover:text-red-500 transition font-bold text-[9px] md:text-[10px]"
                  title="Clear All History"
                >
                  Clear all
                </button>
              </div>
              <div className="flex flex-col gap-1 max-h-[220px] overflow-y-auto pr-1 pb-2 scrollbar-none [mask-image:linear-gradient(to_bottom,black_85%,transparent)]">
                {searchHistory.map((query, index) => (
                  <motion.div
                    key={query}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className="flex items-start justify-between group/row px-2.5 py-2 md:px-3.5 md:py-2.5 hover:bg-theme-accent/5 dark:hover:bg-theme-accent/10 rounded-lg md:rounded-xl transition duration-200 cursor-pointer"
                    onClick={() => executeSearch(query)}
                  >
                    <div className="flex items-start gap-2.5 md:gap-3 truncate">
                      <FaHistory className="text-theme-text/30 group-hover/row:text-theme-accent transition-colors mt-0.5 md:mt-1 flex-shrink-0 text-xs md:text-sm" />
                      <div className="flex flex-col truncate text-left">
                        <span className="text-xs md:text-sm font-bold text-theme-text group-hover/row:text-theme-accent truncate">
                          {query}
                        </span>
                        <span className="text-[9px] md:text-[10px] font-semibold text-theme-text/40 group-hover/row:text-theme-accent/65">
                          Recent search
                        </span>
                      </div>
                    </div>
                    <button
                      aria-label={`Remove ${query} from history`}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFromHistory(query);
                      }}
                      className="opacity-70 sm:opacity-0 sm:group-hover/row:opacity-100 p-1.5 text-theme-text/45 hover:text-red-500 hover:bg-red-500/10 dark:hover:bg-red-500/20 rounded-full transition-opacity duration-200 self-center text-[10px] md:text-xs"
                      title="Remove item"
                    >
                      <FaTimes />
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.main>
      <Footer className="w-full z-30" />
    </div>
  );
}
