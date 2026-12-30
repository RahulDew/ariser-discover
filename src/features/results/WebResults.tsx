import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaBookOpen,
  FaChevronRight,
  FaCopy,
  FaMinus,
  FaPlus,
  FaRegClock,
  FaRegStar,
  FaSearch,
  FaStar,
} from "react-icons/fa";
import { NoData } from "../../components/NoData";
import { SiteFavicon } from "../../components/SiteFavicon";
import { getHostname, sanitizeHttpUrl } from "../../lib/url";

interface OrganicResult {
  title: string;
  link: string;
  displayedLink?: string;
  snippet: string;
  date?: string;
  rating?: number;
  ratingCount?: number;
  priceRange?: string;
  attributes?: Record<string, string>;
  sitelinks?: { title: string; link: string }[];
}

interface RelatedSearch {
  query: string;
}

interface PeopleAlsoAskItem {
  question: string;
  snippet?: string;
  answer?: string;
  title?: string;
  link?: string;
}

interface AnswerBox {
  title?: string;
  answer?: string;
  snippet?: string;
  link?: string;
  type?: string;
}

interface KnowledgeGraph {
  title?: string;
  type?: string;
  description?: string;
  website?: string;
  imageUrl?: string;
  descriptionSource?: string;
  descriptionLink?: string;
  attributes?: Record<string, string>;
}

interface TopStory {
  title: string;
  link: string;
  source: string;
  date: string;
  imageUrl?: string;
}

interface WebResultsProps {
  data: {
    organic?: OrganicResult[];
    peopleAlsoAsk?: PeopleAlsoAskItem[];
    relatedSearches?: RelatedSearch[];
    answerBox?: AnswerBox;
    knowledgeGraph?: KnowledgeGraph;
    topStories?: TopStory[];
  };
  cardVariants: any;
}

export const WebResults: React.FC<WebResultsProps> = ({ data, cardVariants }) => {
  const organicList     = data?.organic || [];
  const serperPAA       = data?.peopleAlsoAsk || [];
  const relatedSearches = data?.relatedSearches || [];

  const [openAccordionIdx, setOpenAccordionIdx] = useState<number | null>(0);
  const [failedFactsImageUrl, setFailedFactsImageUrl] = useState<string | null>(null);
  const [failedStoryImgs, setFailedStoryImgs] = useState<Record<string, boolean>>({});

  if (organicList.length === 0) {
    return <NoData resultType="search" />;
  }

  const handleCopyLink = (e: React.MouseEvent, link: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(link);
  };

  const getPathBreadcrumb = (url: string) => {
    try {
      const path = new URL(url).pathname;
      if (!path || path === "/") return "";
      return path.replace(/^\//, "").replace(/\/$/, "")
        .split("/").map((s) => s.replace(/-|_/g, " ")).join(" › ");
    } catch { return ""; }
  };

  // Top Highlights — built strictly from real Serper snippets
  const getLeadHighlights = () => {
    const clean = (raw?: string) =>
      raw?.replace(/\s*\.{2,}\s*/g, " ").replace(/[,\s;:\-]+$/, "").trim() || "";
    const first = clean(organicList[0]?.snippet);
    const second = clean(organicList[1]?.snippet);
    return { first, second };
  };

  // Citation chips below summary
  const getCitations = () =>
    organicList.slice(0, 3).map((item, idx) => {
      const host = getHostname(item.link);
      let name = host.charAt(0).toUpperCase() + host.slice(1).split(".")[0];
      if (host.endsWith("wikipedia.org")) name = "Wikipedia";
      return { id: idx + 1, name, link: item.link };
    });

  // Quick Facts — rendered strictly when Serper returns knowledgeGraph data
  const getQuickFacts = () => {
    if (!data.knowledgeGraph) return null;
    const kg = data.knowledgeGraph;
    const factsArray: { key: string; value: string }[] = [];
    if (kg.attributes) {
      Object.entries(kg.attributes).forEach(([k, v]) => {
        if (v) factsArray.push({ key: k, value: v });
      });
    }
    if (factsArray.length === 0 && kg.website) {
      factsArray.push({ key: "Website", value: getHostname(kg.website) });
    }
    return {
      title: kg.title || "Quick Facts",
      type: kg.type || "",
      description: kg.description?.trim() || "",
      facts: factsArray,
      imageUrl: kg.imageUrl,
      website: kg.website,
      link: kg.descriptionLink,
      descriptionSource: kg.descriptionSource,
    };
  };

  const factsCard = getQuickFacts();
  const paaList = serperPAA.slice(0, 4);
  const citations = getCitations();
  const highlights = getLeadHighlights();
  const hasRightRail = Boolean(factsCard) || paaList.length > 0;
  const trimmedFactsImage = factsCard?.imageUrl?.trim();
  const hasFactsImage = Boolean(trimmedFactsImage && trimmedFactsImage !== failedFactsImageUrl);

  const renderQuickFactsCard = () => {
    if (!factsCard) return null;
    return (
      <div className="space-y-2.5">
        <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-theme-text opacity-45 pl-1.5 leading-none select-none">
          Quick Facts
        </h4>
        <div className="border border-theme-border/35 bg-theme-card/65 rounded-3xl overflow-hidden shadow-xs">
          {hasFactsImage ? (
            <div className="relative h-44 sm:h-48 lg:h-auto lg:aspect-video w-full bg-theme-card overflow-hidden select-none">
              <img
                src={trimmedFactsImage}
                alt={factsCard.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition duration-300"
                onError={() => setFailedFactsImageUrl(trimmedFactsImage ?? null)}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
              <div className="absolute inset-x-4 bottom-3.5 flex flex-col items-start gap-1.5 z-10">
                {factsCard.type && (
                  <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-xs text-white/95 border border-white/20 max-w-full truncate">
                    {factsCard.type}
                  </span>
                )}
                <h3 className="font-serif-lumen italic text-white text-xl drop-shadow-md font-bold leading-tight">
                  {factsCard.title}
                </h3>
              </div>
            </div>
          ) : (
            <div className="px-5 py-4 border-b border-theme-border/30 bg-gradient-to-br from-theme-accent/10 via-theme-card/55 to-transparent space-y-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-theme-accent/15 border border-theme-accent/25 text-theme-accent flex items-center justify-center flex-shrink-0 font-serif-lumen font-bold text-base select-none">
                  {factsCard.title.charAt(0).toUpperCase() || <FaBookOpen className="text-sm" />}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold font-serif-lumen text-theme-text leading-snug break-words">
                    {factsCard.title}
                  </h3>
                  {factsCard.website && (
                    <p className="text-[11px] font-medium text-theme-muted truncate">
                      {getHostname(factsCard.website)}
                    </p>
                  )}
                </div>
              </div>
              {factsCard.type && (
                <span className="inline-block max-w-full truncate text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-theme-accent/15 text-theme-accent border border-theme-accent/20 select-none">
                  {factsCard.type}
                </span>
              )}
            </div>
          )}
          {(factsCard.description || factsCard.link || factsCard.website || factsCard.facts.length > 0) && (
            <div className="p-5 space-y-4">
              {(factsCard.description || factsCard.link || factsCard.website) && (
                <div>
                  {factsCard.description && (
                    <p className="text-xs md:text-sm text-theme-text/80 leading-relaxed">
                      {factsCard.description}
                    </p>
                  )}
                  {(factsCard.link || factsCard.website) && (
                    <div className={`flex flex-wrap items-center gap-x-4 gap-y-1.5 select-none ${factsCard.description ? "mt-2.5" : ""}`}>
                      {factsCard.link && sanitizeHttpUrl(factsCard.link) && (
                        <a
                          href={sanitizeHttpUrl(factsCard.link)}
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 text-3xs font-bold text-theme-accent hover:underline"
                        >
                          Read more on {factsCard.descriptionSource || "Source"} →
                        </a>
                      )}
                      {factsCard.website && factsCard.website !== factsCard.link && sanitizeHttpUrl(factsCard.website) && (
                        <a
                          href={sanitizeHttpUrl(factsCard.website)}
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 text-3xs font-bold text-theme-muted hover:text-theme-accent hover:underline"
                        >
                          Official website →
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}
              {factsCard.facts.length > 0 && (
                <div className={`${(factsCard.description || factsCard.link || factsCard.website) ? "border-t border-theme-border/30 pt-3.5" : ""} space-y-2.5`}>
                  {factsCard.facts.map((fact, idx) => (
                    <div key={idx} className="flex items-baseline justify-between text-xs md:text-sm gap-4">
                      <span className="text-theme-muted font-semibold flex-shrink-0 select-none">
                        {fact.key}
                      </span>
                      <span className="text-theme-text/90 font-bold text-right break-words">{fact.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">

      {/* LEFT / MAIN COLUMN */}
      <div className={hasRightRail ? "lg:col-span-8 space-y-5" : "lg:col-span-12 max-w-4xl space-y-5"}>

        {/* 💡 Direct Answer (answerBox) */}
        {data.answerBox && (
          <motion.div
            variants={cardVariants}
            className="border-l-4 border-theme-accent bg-theme-accent/5 p-5 rounded-r-3xl rounded-l-md shadow-2xs relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-16 h-16 bg-theme-accent/5 rounded-full blur-lg pointer-events-none" />
            <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-theme-accent mb-2.5 flex items-center gap-1.5 select-none leading-none">
              <span>💡</span> Direct Answer
            </h4>
            <h3 className="text-xl md:text-2xl font-bold font-serif-lumen text-theme-text mb-2.5">
              {data.answerBox.answer || data.answerBox.title}
            </h3>
            {data.answerBox.snippet && (
              <p className="text-sm md:text-base text-theme-text/80 leading-relaxed mb-4">
                {data.answerBox.snippet}
              </p>
            )}
            {data.answerBox.link && (
              <div className="flex items-center justify-between">
                <a
                  href={sanitizeHttpUrl(data.answerBox.link)}
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-2xs text-theme-accent font-extrabold uppercase tracking-wider hover:underline"
                >
                  Source Details →
                </a>
                <button
                  onClick={(e) => handleCopyLink(e, data.answerBox!.link!)}
                  className="text-theme-text/45 hover:text-theme-accent p-1.5 rounded-full hover:bg-theme-accent/10 transition"
                  title="Copy link"
                >
                  <FaCopy className="text-3xs" />
                </button>
              </div>
            )}
          </motion.div>
        )}

        {/* ✨ Top Highlights */}
        {(highlights.first || highlights.second) && (
          <motion.div
            variants={cardVariants}
            className="border border-theme-accent/15 bg-theme-accent/5 p-5 sm:p-6 rounded-3xl relative overflow-hidden shadow-2xs"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-theme-accent/5 rounded-full blur-xl pointer-events-none" />
            <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-theme-accent mb-3 flex items-center gap-1.5 select-none leading-none">
              <span>✨</span> Top Highlights
            </h4>
            <div className="space-y-2 mb-4">
              {highlights.first && (
                <p className="text-sm md:text-base text-theme-text/90 leading-relaxed font-serif-lumen italic">
                  {highlights.first}
                </p>
              )}
              {highlights.second && (
                <p className="text-xs md:text-sm text-theme-text/75 leading-relaxed">
                  {highlights.second}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 select-none">
              {citations.map((source) => (
                <a
                  key={source.id}
                  href={sanitizeHttpUrl(source.link)}
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-theme-card/80 hover:bg-theme-accent/10 border border-theme-border/40 rounded-full text-3xs font-bold text-theme-text hover:text-theme-accent transition-all duration-200"
                >
                  <SiteFavicon urlOrDomain={source.link} size="sm" />
                  <span className="truncate max-w-[100px]">{source.name}</span>
                </a>
              ))}
            </div>
          </motion.div>
        )}

        {/* 📰 Top Stories (inline news) */}
        {data.topStories && data.topStories.length > 0 && (
          <motion.div
            variants={cardVariants}
            className="border border-theme-border/30 bg-theme-card/15 p-5 rounded-3xl space-y-3.5"
          >
            <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-theme-accent leading-none select-none flex items-center gap-1.5">
              <span>📰</span> Top Stories
            </h4>
            
            {/* Horizontal scroll news grid */}
            <div className="flex gap-4 overflow-x-auto scrollbar-none pb-1 select-none">
              {data.topStories.map((story, si) => {
                const storyKey = `${story.link}-${si}`;
                const showStoryImg = Boolean(story.imageUrl) && !failedStoryImgs[storyKey];
                return (
                <a
                  key={storyKey}
                  href={sanitizeHttpUrl(story.link)}
                  rel="noopener noreferrer"
                  className={`group relative w-64 flex-shrink-0 rounded-2xl overflow-hidden ring-1 ring-inset ring-theme-border/25 shadow-xs hover:shadow-md transition-all duration-200 ${
                    showStoryImg ? "h-44 bg-black" : "p-4 bg-theme-card/45 flex flex-col justify-between"
                  }`}
                >
                  {showStoryImg ? (
                    <>
                      <img
                        src={story.imageUrl}
                        alt={story.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        onError={() => setFailedStoryImgs((prev) => ({ ...prev, [storyKey]: true }))}
                      />
                      <div className="absolute inset-x-0 bottom-0 pointer-events-none bg-gradient-to-t from-black/90 via-black/55 to-transparent pt-10 px-3.5 pb-3 space-y-1 opacity-100 group-hover:opacity-0 transition-opacity duration-200">
                        <div className="flex items-center justify-between text-4xs font-extrabold uppercase tracking-wider text-white/75">
                          <span className="truncate">{story.source}</span>
                          <span className="flex-shrink-0">&bull; {story.date}</span>
                        </div>
                        <h5 className="text-xs font-bold font-serif-lumen text-white leading-tight line-clamp-2">
                          {story.title}
                        </h5>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-4xs font-extrabold uppercase tracking-wider text-theme-text opacity-50">
                        <span>{story.source}</span>
                        <span>&bull; {story.date}</span>
                      </div>
                      <h5 className="text-xs font-bold font-serif-lumen text-theme-text group-hover:text-theme-accent transition-colors leading-tight line-clamp-3">
                        {story.title}
                      </h5>
                    </div>
                  )}
                </a>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Mobile-Only Quick Facts */}
        {factsCard && (
          <div className="block lg:hidden mb-5">
            {renderQuickFactsCard()}
          </div>
        )}

        {/* Organic Results */}
        <div className="divide-y divide-theme-border/35">
          {organicList.map((item, i) => {
            const displayDomain = getHostname(item.link);
            const breadcrumb = getPathBreadcrumb(item.link);
            const safeLink = sanitizeHttpUrl(item.link);
            const ratingValid =
              typeof item.rating === "number" && Number.isFinite(item.rating) && item.rating > 0;
            const attrEntries = item.attributes ? Object.entries(item.attributes).slice(0, 3) : [];

            return (
              <div
                key={`${item.link}-${i}`}
                className="group py-5 first:pt-0"
              >
                {/* Site Favicon + Domain Breadcrumb */}
                <div className="flex items-center justify-between mb-2 select-none">
                  <div className="flex items-center gap-2.5 min-w-0 truncate max-w-[85%]">
                    <SiteFavicon urlOrDomain={item.link} />
                    <a
                      href={safeLink}
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-theme-text/70 hover:text-theme-accent hover:underline truncate"
                    >
                      {item.displayedLink ? (
                        item.displayedLink.replace(/^https?:\/\/(www\.)?/, "")
                      ) : (
                        <>
                          {displayDomain}
                          {breadcrumb && (
                            <span className="opacity-45 font-normal"> › {breadcrumb}</span>
                          )}
                        </>
                      )}
                    </a>
                  </div>
                  <button
                    onClick={(e) => handleCopyLink(e, item.link)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 text-theme-text/40 hover:text-theme-accent hover:bg-theme-accent/8 rounded-full transition-all duration-150 flex-shrink-0"
                    title="Copy link"
                  >
                    <FaCopy className="text-[10px]" />
                  </button>
                </div>

                {/* Title */}
                <a href={safeLink} rel="noopener noreferrer" className="block mb-1.5">
                  <h3 className="text-xl font-bold font-serif-lumen text-theme-accent hover:underline leading-tight transition-colors duration-150">
                    {item.title}
                  </h3>
                </a>

                {/* Snippet */}
                {item.snippet && (
                  <p className="text-sm text-theme-text/75 leading-relaxed mb-3">
                    {item.snippet}
                  </p>
                )}

                {/* Rich attributes returned by Serper */}
                {attrEntries.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-theme-text/70">
                    {attrEntries.map(([k, v]) => (
                      <span key={k}>
                        <span className="text-theme-muted font-semibold">{k}:</span>{" "}
                        <span className="font-bold">{v}</span>
                      </span>
                    ))}
                  </div>
                )}

                {/* Sitelinks */}
                {item.sitelinks && item.sitelinks.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-2">
                    {item.sitelinks.slice(0, 4).map((sl, si) => (
                      <a
                        key={si}
                        href={sanitizeHttpUrl(sl.link)}
                        rel="noopener noreferrer"
                        className="px-3 py-1 rounded-full border border-theme-border/40 bg-theme-card/40 text-xs text-theme-accent font-semibold hover:bg-theme-accent/10 transition"
                      >
                        {sl.title}
                      </a>
                    ))}
                  </div>
                )}

                {/* Real metadata pills + 1-click Deep Read action */}
                <div className="flex flex-wrap items-center gap-2 select-none">
                  {i === 0 && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 rounded-full text-3xs font-extrabold uppercase tracking-wide">
                      <FaRegStar className="text-[10px]" /> Top Result
                    </span>
                  )}
                  {ratingValid && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-theme-card/70 border border-theme-border/35 text-theme-text rounded-full text-3xs font-bold">
                      <FaStar className="text-amber-500 text-[9px]" />
                      <span>{item.rating}</span>
                      {item.ratingCount ? (
                        <span className="text-theme-muted">({item.ratingCount.toLocaleString()})</span>
                      ) : null}
                    </span>
                  )}
                  {item.priceRange && (
                    <span className="inline-flex items-center px-2.5 py-1 bg-theme-text/5 text-theme-text/70 rounded-full text-3xs font-bold">
                      {item.priceRange}
                    </span>
                  )}
                  {item.date && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-theme-text/5 text-theme-muted rounded-full text-3xs font-bold">
                      <FaRegClock className="text-[10px]" />
                      {item.date}
                    </span>
                  )}
                  <Link
                    to="/search"
                    search={{ q: item.link, type: "search", scrape: true }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-theme-border/35 bg-theme-card/55 hover:border-theme-accent/60 hover:bg-theme-accent/10 text-3xs font-bold text-theme-text/80 hover:text-theme-accent transition"
                    title="Extract clean article & structured data with Deep Reader"
                  >
                    <FaBookOpen className="text-[9px] text-theme-accent" />
                    <span>Deep Read</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT COLUMN (rendered only when real KG or PAA data exists) */}
      {hasRightRail && (
        <div className="lg:col-span-4 space-y-6">
          {paaList.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-theme-text opacity-45 pl-1.5 leading-none select-none">
                People Also Ask
              </h4>
              <div className="border border-theme-border/35 bg-theme-card/30 rounded-3xl overflow-hidden p-1 shadow-2xs">
                {paaList.map((item, idx) => {
                  const hasAnswerBody = Boolean(item.snippet || item.answer || item.link);
                  if (!hasAnswerBody) {
                    return (
                      <Link
                        key={idx}
                        to="/search"
                        search={{ q: item.question, type: "search" }}
                        className={`w-full px-4 py-3.5 flex items-center justify-between gap-3 text-xs md:text-sm font-bold text-theme-text hover:text-theme-accent hover:bg-theme-accent/5 transition ${
                          idx !== paaList.length - 1 ? "border-b border-theme-border/30" : ""
                        }`}
                      >
                        <span>{item.question}</span>
                        <FaChevronRight className="flex-shrink-0 text-theme-accent opacity-65 text-3xs" />
                      </Link>
                    );
                  }

                  const isOpen = openAccordionIdx === idx;
                  return (
                    <div
                      key={idx}
                      className={`border-theme-border/30 ${idx !== paaList.length - 1 ? "border-b" : ""}`}
                    >
                      <button
                        onClick={() => setOpenAccordionIdx(isOpen ? null : idx)}
                        className="w-full text-left px-4 py-4 flex items-center justify-between gap-3 text-xs md:text-sm font-bold text-theme-text hover:text-theme-accent transition"
                      >
                        <span>{item.question}</span>
                        <span className="flex-shrink-0 text-theme-accent opacity-75">
                          {isOpen ? <FaMinus className="text-3xs" /> : <FaPlus className="text-3xs" />}
                        </span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2, ease: "easeInOut" }}
                            className="overflow-hidden"
                          >
                            <div className="px-4 pb-4 text-xs md:text-sm text-theme-text/85 space-y-3 leading-relaxed border-t border-theme-border/30 pt-3">
                              {(item.snippet || item.answer) && (
                                <p>{item.snippet || item.answer}</p>
                              )}
                              {item.link && (
                                <div className="flex items-center justify-between gap-2">
                                  <a
                                    href={sanitizeHttpUrl(item.link)}
                                    rel="noopener noreferrer"
                                    className="text-theme-accent font-semibold hover:underline text-2xs truncate max-w-[85%]"
                                  >
                                    {item.title || "View source answer →"}
                                  </a>
                                  <button
                                    onClick={(e) => handleCopyLink(e, item.link!)}
                                    className="text-theme-text/45 hover:text-theme-accent p-1 rounded-full hover:bg-theme-accent/10 transition"
                                    title="Copy link"
                                  >
                                    <FaCopy className="text-3xs" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Desktop-Only Quick Facts */}
          {factsCard && (
            <div className="hidden lg:block">
              {renderQuickFactsCard()}
            </div>
          )}
        </div>
      )}

      {/* Related Searches */}
      {relatedSearches.length > 0 && (
        <motion.div
          variants={cardVariants}
          className="col-span-1 lg:col-span-12 border-t border-theme-border/35 pt-6 mt-4 pl-1"
        >
          <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-theme-accent mb-4 select-none flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-theme-accent animate-pulse" />
            Related Searches
          </h4>
          <div className="flex flex-wrap gap-2.5 select-none">
            {relatedSearches.map((term, i) => (
              <motion.div key={i} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/search"
                  search={{ q: term.query, type: "search" }}
                  className="px-4 py-2 bg-theme-card/65 hover:bg-theme-accent/15 border border-theme-border/40 hover:border-theme-accent/45 text-theme-text hover:text-theme-accent rounded-full text-xs font-bold shadow-2xs transition flex items-center gap-2"
                >
                  <FaSearch className="text-[10px] text-theme-accent opacity-85" />
                  {term.query}
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

    </div>
  );
};
