import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaBookOpen,
  FaCheckCircle,
  FaDownload,
  FaExclamationTriangle,
  FaExternalLinkAlt,
  FaGlobe,
  FaLink,
  FaListUl,
  FaTag,
} from "react-icons/fa";
import { useWebpageQuery } from "../../hooks/useWebpageQuery";
import { QuotaExceeded } from "../../components/QuotaExceeded";
import { SiteFavicon } from "../../components/SiteFavicon";
import { sanitizeHttpUrl } from "../../lib/url";
import { extractStructuredFacts, normalizeScrapeUrl, resolveScrapeHero } from "../../lib/scraperHero";
import {
  computeReaderStats,
  extractKeyInsights,
  extractMarkdownImages,
  extractMarkdownLinks,
  parseMarkdownOutline,
} from "../../lib/scraperMarkdown";
import { ScraperReaderBody } from "./ScraperReaderBody";
import { LinksAndMediaPanel, SchemaAndMetaPanel } from "./ScraperSidePanels";

interface ScraperResultsProps {
  url: string;
  cardVariants: any;
}

type ReaderTab = "reader" | "schema" | "links";

export const ScraperResults: React.FC<ScraperResultsProps> = ({ url, cardVariants }) => {
  const normalizedUrl = normalizeScrapeUrl(url);
  const { data, isLoading, isError, error } = useWebpageQuery(normalizedUrl, true);
  const [activeTab, setActiveTab] = useState<ReaderTab>("reader");
  const [heroImgError, setHeroImgError] = useState(false);
  const [articleExpanded, setArticleExpanded] = useState(false);
  const outlineTimerRef = useRef<number | undefined>(undefined);
  const revokeTimersRef = useRef<number[]>([]);

  useEffect(() => {
    setActiveTab("reader");
    setHeroImgError(false);
    setArticleExpanded(false);
  }, [normalizedUrl]);

  useEffect(() => {
    const timers = revokeTimersRef.current;
    return () => {
      if (outlineTimerRef.current !== undefined) {
        window.clearTimeout(outlineTimerRef.current);
      }
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const hero = useMemo(() => resolveScrapeHero(data, normalizedUrl), [data, normalizedUrl]);
  const facts = useMemo(() => extractStructuredFacts(data?.jsonld), [data?.jsonld]);
  const outline = useMemo(() => parseMarkdownOutline(data?.markdown), [data?.markdown]);
  const links = useMemo(
    () => extractMarkdownLinks(data?.markdown, hero.pageUrl || normalizedUrl),
    [data?.markdown, hero.pageUrl, normalizedUrl]
  );
  const images = useMemo(
    () => extractMarkdownImages(data?.markdown, hero.pageUrl || normalizedUrl, hero.imageUrl),
    [data?.markdown, hero.pageUrl, normalizedUrl, hero.imageUrl]
  );
  const insights = useMemo(() => extractKeyInsights(data, hero.description), [data, hero.description]);
  const stats = useMemo(
    () => computeReaderStats(data, outline.length, links.length, images.length),
    [data, outline.length, links.length, images.length]
  );

  const meta = data?.metadata || {};
  const hasContent = Boolean(data?.markdown?.trim() || data?.text?.trim() || hero.description || facts);
  const metaCount = Object.keys(meta).length;

  const handleDownloadJson = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const objectUrl = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), {
      href: objectUrl,
      download: `${hero.domain.replace(/\./g, "_")}_scraped.json`,
    });
    a.click();
    const timerId = window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    revokeTimersRef.current.push(timerId);
  };

  const handleOutlineJump = (id: string) => {
    setActiveTab("reader");
    setArticleExpanded(true);
    if (outlineTimerRef.current !== undefined) {
      window.clearTimeout(outlineTimerRef.current);
    }
    outlineTimerRef.current = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const safeNormalizedUrl = sanitizeHttpUrl(normalizedUrl);
  const safePageUrl = sanitizeHttpUrl(hero.pageUrl) || safeNormalizedUrl;

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-12">
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center space-y-5"
          >
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-theme-accent/20 border-t-theme-accent animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <FaGlobe className="text-theme-accent text-lg animate-pulse" />
              </div>
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-theme-accent animate-pulse">
                Deep Scanning Webpage...
              </p>
              <p className="text-xs text-theme-muted mt-1.5">
                Extracting structured Markdown, Schema.org data, and assets from{" "}
                <span className="text-theme-accent font-semibold">{hero.domain}</span>
              </p>
            </div>
          </motion.div>
        ) : isError ? (
          (error as Error)?.message === "QUOTA_EXCEEDED" ? (
            <QuotaExceeded isScraper={true} />
          ) : (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-24 text-center space-y-4"
            >
              <span className="w-14 h-14 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                <FaExclamationTriangle className="text-2xl text-red-500" />
              </span>
              <p className="text-base font-bold text-theme-text">Deep Scrape Failed</p>
              <p className="text-sm text-theme-muted max-w-md">
                {(error as Error)?.message || "The target website blocked automated extraction."}
              </p>
              <a
                href={safeNormalizedUrl}
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-theme-accent hover:bg-theme-accent-hover text-white rounded-full text-sm font-bold shadow-sm transition-all"
              >
                Open Live Page <FaExternalLinkAlt className="text-[10px]" />
              </a>
            </motion.div>
          )
        ) : !hasContent ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-24 text-center space-y-4"
          >
            <span className="w-14 h-14 rounded-full bg-theme-accent/10 border border-theme-accent/25 flex items-center justify-center">
              <FaGlobe className="text-2xl text-theme-accent" />
            </span>
            <p className="text-base font-bold text-theme-text">No Content Extracted</p>
            <a
              href={safeNormalizedUrl}
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-theme-accent hover:bg-theme-accent-hover text-white rounded-full text-sm font-bold shadow-sm transition-all"
            >
              Open Live Page <FaExternalLinkAlt className="text-[10px]" />
            </a>
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial="hidden"
            animate="visible"
            variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.06 } } }}
            className="space-y-6"
          >
            {/* Floating Toolbar */}
            <motion.div
              variants={cardVariants}
              className="p-4 border border-theme-border/35 bg-theme-card/45 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <SiteFavicon urlOrDomain={hero.domain} size="md" />
                <div className="min-w-0">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-theme-accent block leading-none mb-1">
                    Ariser Deep Reader
                  </span>
                  <a
                    href={safePageUrl}
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-theme-text/85 hover:text-theme-accent truncate block max-w-[260px] md:max-w-lg transition-colors"
                  >
                    {hero.pageUrl}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-theme-accent/10 border border-theme-accent/25 rounded-full text-[10px] font-extrabold uppercase tracking-widest text-theme-accent">
                  <FaCheckCircle className="text-[9px]" /> {stats.wordCount.toLocaleString()} words · ~{stats.readTimeMins} min
                </span>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-theme-bg/70 hover:bg-theme-accent/10 border border-theme-border/40 hover:border-theme-accent text-theme-text hover:text-theme-accent rounded-full text-xs font-bold transition"
                >
                  <FaDownload className="text-[10px]" />
                  <span>JSON</span>
                </button>
                <a
                  href={safePageUrl}
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-theme-accent hover:bg-theme-accent-hover text-white rounded-full text-xs font-bold shadow-xs transition"
                >
                  <span>Open Live</span>
                  <FaExternalLinkAlt className="text-[9px]" />
                </a>
              </div>
            </motion.div>

            {/* Adaptive Hero Card (Split portrait card vs full-bleed landscape banner vs typographic) */}
            <motion.div
              variants={cardVariants}
              className="border border-theme-border/35 bg-theme-card/40 rounded-3xl overflow-hidden shadow-xs"
            >
              {hero.imageUrl && !heroImgError && hero.isPortrait ? (
                <div className="grid grid-cols-1 md:grid-cols-[190px_minmax(0,1fr)] gap-6 p-6 sm:p-8 items-center">
                  <div className="mx-auto md:mx-0 w-40 md:w-full aspect-[2/3] rounded-2xl overflow-hidden bg-theme-bg/70 border border-theme-border/35 shadow-sm">
                    <img
                      src={hero.imageUrl}
                      alt={hero.imageAlt}
                      onError={() => setHeroImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-3 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <SiteFavicon urlOrDomain={hero.domain} />
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-theme-muted">
                        {hero.siteName}
                      </span>
                      {facts?.entityTypes[0] && (
                        <span className="px-2 py-0.5 rounded-full bg-theme-accent/15 text-theme-accent text-[10px] font-bold">
                          {facts.entityTypes[0]}
                        </span>
                      )}
                      {hero.quickBadge && (
                        <span className="px-2 py-0.5 rounded-full bg-theme-bg/75 border border-theme-border/35 text-[10px] font-semibold text-theme-text/80">
                          {hero.quickBadge}
                        </span>
                      )}
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold font-serif-lumen text-theme-text leading-tight">
                      {hero.title}
                    </h1>
                    {hero.description && (
                      <p className="text-sm sm:text-[15px] text-theme-text/75 leading-relaxed">{hero.description}</p>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  {hero.imageUrl && !heroImgError && (
                    <div className="relative w-full aspect-[16/9] md:aspect-[21/9] bg-theme-card/60 overflow-hidden border-b border-theme-border/30">
                      <img
                        src={hero.imageUrl}
                        alt={hero.imageAlt}
                        onError={() => setHeroImgError(true)}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />
                    </div>
                  )}
                  <div className="p-6 sm:p-8 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <SiteFavicon urlOrDomain={hero.domain} />
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-theme-muted">
                        {hero.siteName}
                      </span>
                      {facts?.entityTypes[0] && (
                        <span className="px-2 py-0.5 rounded-full bg-theme-accent/15 text-theme-accent text-[10px] font-bold">
                          {facts.entityTypes[0]}
                        </span>
                      )}
                      {hero.quickBadge && (
                        <span className="px-2 py-0.5 rounded-full bg-theme-bg/75 border border-theme-border/35 text-[10px] font-semibold text-theme-text/80">
                          {hero.quickBadge}
                        </span>
                      )}
                    </div>
                    <h1 className="text-xl sm:text-3xl font-bold font-serif-lumen text-theme-text leading-snug">
                      {hero.title}
                    </h1>
                    {hero.description && (
                      <p className="text-sm sm:text-[15px] text-theme-text/75 leading-relaxed">{hero.description}</p>
                    )}
                  </div>
                </>
              )}
            </motion.div>

            {/* Sub-Navigation Pills */}
            <div className="flex flex-wrap items-center gap-2 select-none">
              {(
                [
                  { id: "reader", label: "Reader View", icon: FaBookOpen, count: outline.length },
                  { id: "schema", label: "Facts & Schema", icon: FaTag, count: metaCount + (facts ? 1 : 0) },
                  { id: "links", label: "Links & Media", icon: FaLink, count: links.length + images.length },
                ] as const
              ).map(({ id, label, icon: Icon, count }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    aria-pressed={active}
                    className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition ${
                      active
                        ? "text-white"
                        : "text-theme-text/75 bg-theme-card/45 border border-theme-border/35 hover:border-theme-accent/50 hover:text-theme-accent"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="activeDeepReaderTab"
                        transition={{ type: "spring", stiffness: 500, damping: 35 }}
                        className="absolute inset-0 rounded-full bg-theme-accent -z-10 shadow-sm"
                      />
                    )}
                    <Icon className="text-[11px]" />
                    <span>{label}</span>
                    {count > 0 && (
                      <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${active ? "bg-white/20 text-white" : "bg-theme-bg/75 text-theme-muted"}`}>
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {activeTab === "reader" ? (
              <div className="space-y-6">
                {insights.length > 0 && (
                  <motion.div
                    variants={cardVariants}
                    className="border border-theme-accent/20 bg-theme-accent/5 p-5 sm:p-6 rounded-3xl"
                  >
                    <h2 className="text-[10px] font-extrabold uppercase tracking-widest text-theme-accent mb-3 flex items-center gap-1.5">
                      <span>✨</span> Key Highlights from Article
                    </h2>
                    <ul className="space-y-2.5">
                      {insights.map((item, idx) => (
                        <li key={idx} className="text-xs sm:text-sm text-theme-text/85 flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-theme-accent mt-2 flex-shrink-0" />
                          <span className="leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}

                <div className={outline.length > 1 ? "grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_270px] gap-6 items-start" : ""}>
                  <ScraperReaderBody
                    markdown={data?.markdown}
                    plainText={data?.text}
                    baseUrl={hero.pageUrl || normalizedUrl}
                    stats={stats}
                    outline={outline}
                    expanded={articleExpanded}
                    onToggleExpanded={() => setArticleExpanded((prev) => !prev)}
                  />

                  {outline.length > 1 && (
                    <aside className="hidden lg:block sticky top-6 p-5 rounded-3xl border border-theme-border/35 bg-theme-card/35 space-y-3">
                      <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-widest text-theme-accent">
                        <FaListUl className="text-[10px]" />
                        <span>Section Outline</span>
                      </div>
                      <nav aria-label="Article outline" className="max-h-[420px] overflow-y-auto space-y-1 pr-1">
                        {outline.slice(0, 32).map((h) => (
                          <button
                            key={h.id}
                            type="button"
                            onClick={() => handleOutlineJump(h.id)}
                            className={`w-full text-left py-1.5 px-2.5 rounded-xl text-xs transition hover:bg-theme-accent/10 hover:text-theme-accent truncate ${
                              h.level === 1
                                ? "font-bold text-theme-text"
                                : h.level === 2
                                ? "pl-4 font-semibold text-theme-text/80"
                                : "pl-6 text-theme-muted"
                            }`}
                          >
                            {h.text}
                          </button>
                        ))}
                      </nav>
                    </aside>
                  )}
                </div>
              </div>
            ) : activeTab === "schema" ? (
              <SchemaAndMetaPanel facts={facts} meta={meta} />
            ) : (
              <LinksAndMediaPanel links={links} images={images} />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
