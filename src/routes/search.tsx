import React, { Suspense, lazy, useState, useEffect } from "react";
import { createRoute, useRouter } from "@tanstack/react-router";
import { Route as rootRoute } from "./__root";
import { useSearchQuery } from "../hooks/useSearchQuery";
import { SearchHeader } from "../components/SearchHeader";
import { SearchTabs } from "../components/SearchTabs";
import { extractMapsViewportLl } from "../lib/maps";
import { prefersReducedMotion } from "../lib/motion";
import { isLikelyUrl } from "../lib/url";
import { motion } from "framer-motion";
import { FaSearch } from "react-icons/fa";
import Loading from "../components/Loading";
import { NoData } from "../components/NoData";
import { QuotaExceeded } from "../components/QuotaExceeded";
import Footer from "../components/Footer";

const WebResults = lazy(() =>
  import("../features/results/WebResults").then((m) => ({ default: m.WebResults }))
);
const ImageResults = lazy(() =>
  import("../features/results/ImageResults").then((m) => ({ default: m.ImageResults }))
);
const VideoResults = lazy(() =>
  import("../features/results/VideoResults").then((m) => ({ default: m.VideoResults }))
);
const NewsResults = lazy(() =>
  import("../features/results/NewsResults").then((m) => ({ default: m.NewsResults }))
);
const ShoppingResults = lazy(() =>
  import("../features/results/ShoppingResults").then((m) => ({ default: m.ShoppingResults }))
);
const ScholarResults = lazy(() =>
  import("../features/results/ScholarResults").then((m) => ({ default: m.ScholarResults }))
);
const ScraperResults = lazy(() =>
  import("../features/results/ScraperResults").then((m) => ({ default: m.ScraperResults }))
);
const PlaceResults = lazy(() =>
  import("../features/results/PlaceResults").then((m) => ({ default: m.PlaceResults }))
);

export const searchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/search",
  validateSearch: (search) => {
    const rawPage = Number(search.page);
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
    return {
      q: (search.q as string) || "",
      type: (search.type as string) || "search",
      page,
      hl: (search.hl as string) || "en",
      gl: (search.gl as string) || "us",
      tbs: (search.tbs as string) || "anytime",
      batch: search.batch === "true" || search.batch === true,
      scrape: search.scrape === "true" || search.scrape === true,
      location: typeof search.location === "string" && search.location.trim() ? search.location.trim() : undefined,
      ll: typeof search.ll === "string" && search.ll.trim() ? search.ll.trim() : undefined,
    };
  },
  component: SearchComponent,
});

function SearchComponent() {
  const router = useRouter();
  const { q, type, hl, gl, tbs, batch, scrape, location, ll, page } = searchRoute.useSearch();
  const [inputVal, setInputVal] = useState(q);
  const [activeBatchIndex, setActiveBatchIndex] = useState(0);
  const [scrapeMode, setScrapeMode] = useState(scrape);
  const [mapsAnchorLl, setMapsAnchorLl] = useState<string | undefined>(undefined);

  useEffect(() => {
    setInputVal(q);
    setActiveBatchIndex(0);
    setScrapeMode(scrape);
    setMapsAnchorLl(undefined);
  }, [q, scrape, type, gl, location]);

  useEffect(() => {
    document.title = q ? `${q} - Ariser Discover` : "Ariser Discover";
  }, [q]);

  const navigateSearch = (
    overrides: Partial<{
      q: string;
      type: string;
      page: number;
      hl: string;
      gl: string;
      tbs: string;
      batch: boolean;
      scrape: boolean;
      location: string | undefined;
      ll: string | undefined;
    }>,
    replace = false
  ) => {
    router.navigate({
      to: "/search",
      search: {
        q,
        type,
        page,
        hl,
        gl,
        tbs,
        batch,
        scrape: scrapeMode,
        location,
        ll,
        ...overrides,
      },
      replace,
    });
  };

  const handleScrapeModeToggle = (val: boolean) => {
    setScrapeMode(val);
    navigateSearch({ scrape: val, page: 1 }, true);
  };

  const isUrl = isLikelyUrl(q);
  const shouldScrape = scrape && isUrl;

  const resolvedLl = ll || (type === "maps" && page > 1 ? mapsAnchorLl : undefined);
  const { data, isLoading, isError, error } = useSearchQuery(
    q,
    type,
    page,
    hl,
    gl,
    tbs,
    batch,
    !scrape,
    location,
    resolvedLl
  );

  useEffect(() => {
    if (type !== "maps" || page !== 1 || !data) return;
    const item = Array.isArray(data) ? data[activeBatchIndex] : data;
    const nextLl = extractMapsViewportLl(item);
    if (nextLl) setMapsAnchorLl(nextLl);
  }, [type, page, data, activeBatchIndex]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    navigateSearch({
      q: inputVal.trim(),
      page: 1,
      scrape: scrapeMode,
      ll: undefined,
    });
  };

  const handleTabChange = (nextType: string) => {
    setScrapeMode(false);
    navigateSearch({
      type: nextType,
      page: 1,
      scrape: false,
      ll: undefined,
    });
  };

  const fastScrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring" as const, stiffness: 450, damping: 32 }
    }
  };

  const renderResultsDispatcher = () => {
    const view = (() => {
      if (shouldScrape) {
        return <ScraperResults url={q} cardVariants={cardVariants} />;
      }

      if (!data) return <NoData resultType={type} />;
      const activeData = Array.isArray(data) ? data[activeBatchIndex] : data;
      if (!activeData) return <NoData resultType={type} />;

      switch (type) {
        case "images":
          return <ImageResults data={activeData} cardVariants={cardVariants} />;
        case "videos":
          return <VideoResults data={activeData} cardVariants={cardVariants} />;
        case "news":
          return <NewsResults data={activeData} cardVariants={cardVariants} />;
        case "shopping":
          return <ShoppingResults data={activeData} cardVariants={cardVariants} />;
        case "scholar":
          return <ScholarResults data={activeData} cardVariants={cardVariants} />;
        case "maps":
        case "places":
          return <PlaceResults data={activeData} cardVariants={cardVariants} resultType={type} />;
        case "search":
        default:
          return <WebResults data={activeData} cardVariants={cardVariants} />;
      }
    })();

    return <Suspense fallback={<Loading />}>{view}</Suspense>;
  };

  const activeDataForStats = Array.isArray(data) ? data[activeBatchIndex] : data;

  const liveResultCount = activeDataForStats?.searchInformation?.totalResults
    ? Number(activeDataForStats.searchInformation.totalResults).toLocaleString()
    : null;

  const liveSearchTime = activeDataForStats?.searchInformation?.timeTaken
    ? `${activeDataForStats.searchInformation.timeTaken.toFixed(2)}s`
    : null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className="min-h-screen flex flex-col justify-between bg-theme-bg relative pb-32 sm:pb-36"
    >
      
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-theme-accent/5 blur-[100px] pointer-events-none select-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[35vw] h-[35vw] rounded-full bg-theme-text/3 blur-[90px] pointer-events-none select-none" />
      </div>

      <div className="relative z-40 w-full">
        <SearchHeader 
          type={type} 
          inputVal={inputVal} 
          setInputVal={setInputVal} 
          onSubmit={handleSearchSubmit}
          onSelectSuggestion={(nextQuery) =>
            navigateSearch({ q: nextQuery, page: 1, scrape: scrapeMode, ll: undefined })
          }
          scrapeMode={scrapeMode}
          setScrapeMode={handleScrapeModeToggle}
        />

        {shouldScrape ? (
          <div className="w-full max-w-7xl mx-auto px-4 md:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-theme-border/35 text-xs select-none">
            <span className="inline-flex items-center gap-2 text-theme-muted font-semibold">
              <span className="w-2 h-2 rounded-full bg-theme-accent animate-pulse" />
              Deep Reader Active — Markdown, Schema &amp; Links extracted directly
            </span>
            <button
              type="button"
              onClick={() => handleScrapeModeToggle(false)}
              className="px-3.5 py-1 rounded-full border border-theme-border/40 bg-theme-card/55 hover:border-theme-accent/60 text-theme-text hover:text-theme-accent font-bold transition"
            >
              Switch to Web Search
            </button>
          </div>
        ) : (
          <SearchTabs 
            type={type} 
            onTabChange={handleTabChange} 
            hl={hl}
            gl={gl}
            tbs={tbs}
            batch={batch}
            onFiltersChange={(nextFilters) => {
              navigateSearch({
                hl: nextFilters.hl ?? hl,
                gl: nextFilters.gl ?? gl,
                tbs: nextFilters.tbs ?? tbs,
                batch: nextFilters.batch ?? batch,
                page: 1,
                ll: undefined,
              });
            }}
          />
        )}
      </div>

      <main className="flex-grow w-full max-w-7xl mx-auto px-4 pt-6 pb-10 md:px-8 z-10 min-w-0">
        {scrape && !isUrl ? (
          <motion.div
            key="invalid-url-scrape"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 450, damping: 30 }}
            className="flex flex-col items-center justify-center py-20 text-center select-none"
          >
            <div className="w-16 h-16 bg-yellow-500/10 border border-yellow-500/20 text-yellow-600 dark:text-yellow-400 rounded-full flex items-center justify-center mb-6 text-3xl shadow-sm">
              ⚠️
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-theme-text mb-3">Invalid URL for Scraper</h2>
            <p className="text-sm md:text-base text-theme-text/60 max-w-lg mb-6 leading-relaxed">
              Deep Reader Scraper requires a valid website address starting with <code className="bg-theme-card px-1.5 py-0.5 rounded border border-theme-border font-mono text-xs text-theme-accent">http://</code> or <code className="bg-theme-card px-1.5 py-0.5 rounded border border-theme-border font-mono text-xs text-theme-accent">https://</code>.
            </p>
            <button
              onClick={() => handleScrapeModeToggle(false)}
              className="px-6 py-2.5 bg-theme-accent hover:bg-theme-accent-hover text-white font-extrabold rounded-full shadow-md hover:scale-103 active:scale-97 transition duration-150 text-sm"
            >
              Switch to Standard Search
            </button>
          </motion.div>
        ) : (
          <>
            {q && !isLoading && !isError && liveResultCount && (
              <div className="text-xs text-theme-text/50 font-medium mb-5 select-none animate-fade-in pl-1">
                About {liveResultCount} results • {liveSearchTime}
              </div>
            )}

            {q && !isLoading && !isError && Array.isArray(data) && data.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 mb-6 p-1.5 bg-theme-card/30 border border-theme-border/60 rounded-2xl w-fit select-none">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-theme-text opacity-45 px-3">
                  Batch Queries:
                </span>
                {data.map((item, idx) => {
                  const queryStr = item?.searchParameters?.q || `Query ${idx + 1}`;
                  const isActive = activeBatchIndex === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveBatchIndex(idx)}
                      className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                        isActive
                          ? "bg-theme-accent text-white shadow-sm"
                          : "text-theme-text/80 hover:text-theme-accent hover:bg-theme-accent/5"
                      }`}
                    >
                      {queryStr}
                    </button>
                  );
                })}
              </div>
            )}

            <div>
              {!q ? (
                <motion.div 
                  key="no-query"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center justify-center py-24 text-gray-400 dark:text-neutral-500"
                >
                  <FaSearch className="text-6xl mb-4 text-theme-accent opacity-30" />
                  <p className="text-lg font-medium">Please enter a search query above to begin.</p>
                </motion.div>
              ) : shouldScrape ? (
                <motion.div
                  key={`${q}-${type}-${page}-${activeBatchIndex}`}
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.03,
                      },
                    },
                  }}
                >
                  {renderResultsDispatcher()}
                </motion.div>
              ) : isLoading ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-full py-6"
                >
                  <Loading />
                </motion.div>
              ) : isError ? (
                error?.message === "QUOTA_EXCEEDED" ? (
                  <QuotaExceeded />
                ) : (
                  <motion.div 
                    key="error"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-red-50/50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 p-6 rounded-2xl max-w-lg mx-auto mt-10 shadow-sm"
                  >
                    <h3 className="font-bold text-lg mb-2 flex items-center">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500 mr-2.5 animate-pulse" />
                      Search failed
                    </h3>
                    <p className="text-sm">{error?.message || "An unexpected error occurred."}</p>
                  </motion.div>
                )
              ) : (
                <motion.div
                  key={`${q}-${type}-${page}-${activeBatchIndex}`}
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.03,
                      },
                    },
                  }}
                >
                  {renderResultsDispatcher()}
                </motion.div>
              )}
            </div>

            {q && !isLoading && !isError && activeDataForStats && type !== "places" && (() => {
              const itemsKey =
                type === "images"
                  ? "images"
                  : type === "videos"
                  ? "videos"
                  : type === "news"
                  ? "news"
                  : type === "shopping"
                  ? "shopping"
                  : type === "maps"
                  ? "places"
                  : "organic";
              const activeItems = activeDataForStats?.[itemsKey];
              const hasMoreResults = Array.isArray(activeItems) && activeItems.length > 0;
              if (!hasMoreResults && page === 1) return null;

              return (
                <div className="flex items-center justify-center gap-2.5 mt-10 mb-4 select-none flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      navigateSearch({ page: Math.max(1, page - 1) });
                      fastScrollToTop();
                    }}
                    disabled={page === 1}
                    className="flex items-center gap-2 px-4 py-2 rounded-full border border-theme-border/40 bg-theme-card/45 text-theme-text text-xs sm:text-sm font-bold hover:bg-theme-accent/10 hover:border-theme-accent/45 hover:text-theme-accent transition-all duration-150 disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    ← Prev
                  </button>

                  <span className="px-4 py-2 rounded-full bg-theme-card/65 ring-1 ring-inset ring-theme-border/35 text-xs sm:text-sm font-bold text-theme-text">
                    Page <span className="text-theme-accent">{page}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      navigateSearch({ page: page + 1 });
                      fastScrollToTop();
                    }}
                    disabled={!hasMoreResults}
                    className="flex items-center gap-2 px-4 py-2 rounded-full border border-theme-border/40 bg-theme-card/45 text-theme-text text-xs sm:text-sm font-bold hover:bg-theme-accent/10 hover:border-theme-accent/45 hover:text-theme-accent transition-all duration-150 disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    Next →
                  </button>
                </div>
              );
            })()}
          </>
        )}
      </main>

      <Footer />
    </motion.div>
  );
}
