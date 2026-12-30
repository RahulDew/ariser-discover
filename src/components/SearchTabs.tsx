import React, { useState } from "react";
import { FaGlobe, FaImage, FaRegNewspaper, FaVideo, FaShoppingCart, FaSlidersH, FaChevronDown, FaGraduationCap, FaMapMarkedAlt, FaMapMarkerAlt } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

interface SearchTabsProps {
  type: string;
  onTabChange: (tabId: string) => void;
  hl: string;
  gl: string;
  tbs: string;
  batch: boolean;
  onFiltersChange: (filters: { hl?: string; gl?: string; tbs?: string; batch?: boolean }) => void;
  totalResults?: string;
}

export const SearchTabs: React.FC<SearchTabsProps> = ({
  type,
  onTabChange,
  hl,
  gl,
  tbs,
  batch,
  onFiltersChange,
  totalResults,
}) => {
  const [showDrawer, setShowDrawer] = useState(false);

  const formatCount = (countStr?: string) => {
    if (!countStr) return "";
    const num = parseInt(countStr.replace(/,/g, ""), 10);
    if (isNaN(num)) return "";
    if (num >= 1000000) return `${(num / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1).replace(/\.0$/, "")}K`;
    return num.toString();
  };

  const allCount = formatCount(totalResults);
  const imagesCount = totalResults ? formatCount((parseInt(totalResults.replace(/,/g, ""), 10) * 0.65).toString()) : "";

  const tabs = [
    { id: "search", label: "All",      icon: <FaGlobe className="text-xs" /> },
    { id: "images", label: "Images",   icon: <FaImage className="text-xs" /> },
    { id: "news",   label: "News",     icon: <FaRegNewspaper className="text-xs" /> },
    { id: "videos", label: "Videos",   icon: <FaVideo className="text-xs" /> },
    { id: "maps",   label: "Maps",     icon: <FaMapMarkedAlt className="text-xs" /> },
    { id: "places", label: "Places",   icon: <FaMapMarkerAlt className="text-xs" /> },
    { id: "shopping", label: "Shopping", icon: <FaShoppingCart className="text-xs" /> },
    { id: "scholar", label: "Scholar",  icon: <FaGraduationCap className="text-xs" /> },
  ];

  const timeFilters = [
    { id: "anytime", label: "Any time" },
    { id: "24h",     label: "24 h" },
    { id: "week",    label: "Week" },
    { id: "month",   label: "Month" },
    { id: "year",    label: "Year" },
  ];

  const hasCustomOptions = hl !== "en" || gl !== "us" || batch;
  const isLocationMode = type === "maps" || type === "places";

  return (
    <div className="border-b border-theme-border bg-theme-bg/70 backdrop-blur-md px-4 md:px-8 py-2 md:py-2.5 transition-colors duration-300">
      <div className="max-w-7xl mx-auto flex flex-col">
        
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 xl:gap-3">
          <div className="flex items-center gap-1 p-1 bg-theme-card/75 border border-theme-border rounded-full w-fit max-w-full overflow-x-auto scrollbar-none select-none shadow-2xs">
            {tabs.map((tab) => {
              const isActive = type === tab.id;
              let displayLabel = tab.label;
              if (tab.id === "search" && allCount) displayLabel = `All ${allCount}`;
              if (tab.id === "images" && imagesCount) displayLabel = `Images ${imagesCount}`;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`py-1.5 px-2.5 sm:px-3 rounded-full flex items-center gap-1.5 font-bold text-xs relative transition-all duration-150 flex-shrink-0 z-10 ${
                    isActive
                      ? "text-white font-extrabold shadow-xs"
                      : "text-theme-text/80 hover:text-theme-accent"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeSearchTab"
                      transition={{ type: "spring", stiffness: 550, damping: 36 }}
                      className="absolute inset-0 bg-theme-accent rounded-full -z-10 shadow-sm"
                    />
                  )}
                  {tab.icon}
                  <span>{displayLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 max-w-full overflow-x-auto scrollbar-none select-none">
            
            <div
              className={`flex items-center gap-2 transition-opacity duration-200 ${
                isLocationMode ? "opacity-45" : "opacity-100"
              }`}
              title={
                isLocationMode
                  ? "Time filters apply to Web, Images, News, Videos, and Shopping"
                  : undefined
              }
            >
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-theme-muted pr-1">
                TIME
              </span>
              <div className="flex items-center gap-1.5">
                {timeFilters.map((filter) => {
                  const isSelected = tbs === filter.id;
                  return (
                    <button
                      key={filter.id}
                      onClick={() => onFiltersChange({ tbs: filter.id })}
                      className={`px-3 py-1 rounded-full border text-xs font-semibold relative transition-all duration-150 flex-shrink-0 z-10 ${
                        isSelected
                          ? "border-theme-accent text-theme-accent font-bold"
                          : "border-theme-border bg-theme-card/45 hover:border-theme-accent text-theme-text/80 hover:text-theme-accent"
                      }`}
                    >
                      {isSelected && (
                        <motion.div
                          layoutId="activeTimeFilter"
                          transition={{ type: "spring", stiffness: 550, damping: 36 }}
                          className="absolute inset-0 bg-theme-accent/10 rounded-full -z-10"
                        />
                      )}
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <span className="w-px h-6 bg-theme-border" />

            <button
              onClick={() => setShowDrawer(!showDrawer)}
              className={`relative px-3.5 py-1 rounded-full border text-xs font-bold transition-all duration-200 flex items-center gap-1.5 flex-shrink-0 ${
                showDrawer
                  ? "border-theme-accent bg-theme-accent text-white shadow-sm"
                  : "border-theme-border bg-theme-card/55 hover:border-theme-accent text-theme-text/85 hover:text-theme-accent"
              }`}
              title="Toggle Advanced Search Filters"
            >
              <FaSlidersH className="text-[10px]" />
              <span>Options</span>
              {hasCustomOptions && !showDrawer && (
                <span className="w-1.5 h-1.5 rounded-full bg-theme-accent" aria-label="Active filters" />
              )}
            </button>

          </div>
        </div>

        <AnimatePresence>
          {showDrawer && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 450, damping: 32 }}
              className="overflow-hidden"
            >
              <div className="border border-theme-border/80 bg-theme-card/50 rounded-2xl mt-2.5 px-4 py-3 flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-theme-text opacity-45 select-none">
                  Language
                </span>
                <div className="relative">
                  <select
                    value={hl}
                    onChange={(e) => onFiltersChange({ hl: e.target.value })}
                    className="appearance-none pl-4 pr-8 py-1.5 rounded-full border border-theme-border bg-theme-card/50 text-theme-text text-xs font-bold outline-none hover:border-theme-accent/50 focus:border-theme-accent transition cursor-pointer select-none"
                  >
                    <option value="en">English (US)</option>
                    <option value="hi">Hindi (India)</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="de">German</option>
                    <option value="ja">Japanese</option>
                  </select>
                  <FaChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-theme-accent text-[9px] pointer-events-none opacity-80" />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-theme-text opacity-45 select-none">
                  Region
                </span>
                <div className="relative">
                  <select
                    value={gl}
                    onChange={(e) => onFiltersChange({ gl: e.target.value })}
                    className="appearance-none pl-4 pr-8 py-1.5 rounded-full border border-theme-border bg-theme-card/50 text-theme-text text-xs font-bold outline-none hover:border-theme-accent/50 focus:border-theme-accent transition cursor-pointer select-none"
                  >
                    <option value="us">United States</option>
                    <option value="in">India</option>
                    <option value="uk">United Kingdom</option>
                    <option value="ca">Canada</option>
                    <option value="de">Germany</option>
                    <option value="fr">France</option>
                    <option value="jp">Japan</option>
                  </select>
                  <FaChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-theme-accent text-[9px] pointer-events-none opacity-80" />
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-theme-text opacity-45 select-none">
                  Batch Search
                </span>
                <label className="relative inline-flex items-center cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={batch}
                    onChange={(e) => onFiltersChange({ batch: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-theme-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-theme-accent"></div>
                  <span className="ml-2 text-xs font-bold text-theme-text/80 peer-checked:text-theme-accent transition">
                    {batch ? "Enabled" : "Disabled"}
                  </span>
                </label>
              </div>

              <span className="text-3xs text-theme-muted ml-auto font-medium select-none max-w-xs text-right hidden lg:block leading-tight">
                {batch ? "Separate multiple queries using commas or newlines." : "Toggle Batch to search multiple keywords concurrently."}
              </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
};
