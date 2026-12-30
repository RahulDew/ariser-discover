import React, { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { FaBookOpen, FaCalendarAlt, FaExternalLinkAlt, FaImage, FaLink, FaQuoteRight, FaSearch, FaStar, FaTag, FaUser } from "react-icons/fa";
import type { StructuredFacts } from "../../lib/scraperHero";
import type { ExtractedLink, ExtractedMediaImage } from "../../lib/scraperMarkdown";
import { SiteFavicon } from "../../components/SiteFavicon";

interface SchemaAndMetaPanelProps {
  facts: StructuredFacts | null;
  meta: Record<string, string>;
}

const SKIP_META_KEYS = new Set([
  "og:image",
  "og:image:alt",
  "og:url",
  "og:description",
  "og:title",
  "twitter:description",
  "twitter:title",
  "title",
  "description",
]);

function formatMetaKey(key: string): string {
  return key
    .replace(/^(og:|twitter:|fb:)/i, "")
    .replace(/[_:]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

export const SchemaAndMetaPanel: React.FC<SchemaAndMetaPanelProps> = ({ facts, meta }) => {
  const metaEntries = useMemo(
    () =>
      Object.entries(meta)
        .filter(([k, v]) => typeof v === "string" && v.trim() && !SKIP_META_KEYS.has(k))
        .slice(0, 24),
    [meta]
  );

  return (
    <div className="space-y-6">
      {facts && (
        <section className="p-6 rounded-3xl border border-theme-border/35 bg-theme-card/40 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-theme-accent">
                Schema.org Structured Data
              </span>
              {facts.entityTypes.map((type) => (
                <span
                  key={type}
                  className="px-2.5 py-0.5 rounded-full bg-theme-accent/15 border border-theme-accent/25 text-[10px] font-extrabold uppercase tracking-wider text-theme-accent"
                >
                  {type}
                </span>
              ))}
            </div>

            {facts.rating && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/25 text-xs font-bold text-theme-text">
                <FaStar className="text-amber-500 text-[11px]" />
                <span>
                  {facts.rating.value}
                  {facts.rating.best ? ` / ${facts.rating.best}` : ""}
                </span>
                {facts.rating.count ? (
                  <span className="text-theme-muted">({facts.rating.count.toLocaleString()})</span>
                ) : null}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-3 text-xs text-theme-text/80">
            {facts.authors.length > 0 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-theme-bg/65 border border-theme-border/35 font-semibold">
                <FaUser className="text-[10px] text-theme-accent" />
                {facts.authors.join(", ")}
              </span>
            )}
            {facts.publisher && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-theme-bg/65 border border-theme-border/35 font-semibold">
                Publisher: {facts.publisher}
              </span>
            )}
            {facts.publishedDate && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-theme-bg/65 border border-theme-border/35 font-semibold">
                <FaCalendarAlt className="text-[10px] text-theme-accent" />
                Published {facts.publishedDate}
              </span>
            )}
            {facts.modifiedDate && facts.modifiedDate !== facts.publishedDate && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-theme-bg/65 border border-theme-border/35 font-semibold">
                Updated {facts.modifiedDate}
              </span>
            )}
            {facts.priceLabel && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 font-bold">
                {facts.priceLabel}
              </span>
            )}
          </div>

          {facts.attributes.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {facts.attributes.map((attr) => (
                <div
                  key={`${attr.label}-${attr.value}`}
                  className="p-3.5 rounded-2xl bg-theme-bg/55 border border-theme-border/30 flex flex-col gap-1"
                >
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-theme-accent">
                    {attr.label}
                  </span>
                  <span className="text-xs font-medium text-theme-text/85 break-words line-clamp-3">
                    {attr.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {facts.review && (
            <div className="p-4 rounded-2xl bg-theme-accent/5 border border-theme-accent/20 space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-theme-accent">
                <FaQuoteRight className="text-[10px]" />
                <span>Featured Review{facts.review.author ? ` by ${facts.review.author}` : ""}</span>
                {facts.review.date && <span className="text-theme-muted font-medium">· {facts.review.date}</span>}
              </div>
              {facts.review.headline && (
                <p className="text-sm font-bold text-theme-text font-serif-lumen">{facts.review.headline}</p>
              )}
              <p className="text-xs sm:text-sm text-theme-text/80 leading-relaxed line-clamp-4">
                {facts.review.body}
              </p>
            </div>
          )}
        </section>
      )}

      {metaEntries.length > 0 && (
        <section className="p-6 rounded-3xl border border-theme-border/35 bg-theme-card/35 space-y-4">
          <div className="flex items-center gap-2">
            <FaTag className="text-xs text-theme-accent" />
            <h3 className="text-sm font-bold text-theme-text">HTML &amp; Social Meta Tags ({metaEntries.length})</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {metaEntries.map(([key, value]) => (
              <div
                key={key}
                className="flex flex-col gap-1 p-3.5 bg-theme-bg/55 border border-theme-border/30 rounded-2xl"
              >
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-theme-accent">
                  {formatMetaKey(key)}
                </span>
                <span className="text-xs font-medium text-theme-text/80 break-all line-clamp-3">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

interface LinksAndMediaPanelProps {
  links: ExtractedLink[];
  images: ExtractedMediaImage[];
}

export const LinksAndMediaPanel: React.FC<LinksAndMediaPanelProps> = ({ links, images }) => {
  const [filterText, setFilterText] = useState("");
  const [scope, setScope] = useState<"all" | "internal" | "external">("all");
  const [hiddenImages, setHiddenImages] = useState<Record<string, boolean>>({});

  const visibleLinks = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return links
      .filter((link) => {
        if (scope === "internal" && link.isExternal) return false;
        if (scope === "external" && !link.isExternal) return false;
        if (!q) return true;
        return link.label.toLowerCase().includes(q) || link.domain.toLowerCase().includes(q);
      })
      .slice(0, 60);
  }, [links, filterText, scope]);

  const visibleImages = images.filter((img) => !hiddenImages[img.src]);

  return (
    <div className="space-y-6">
      <section className="p-5 sm:p-6 rounded-3xl border border-theme-border/35 bg-theme-card/35 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FaLink className="text-xs text-theme-accent" />
            <h3 className="text-sm font-bold text-theme-text">Extracted Links ({links.length})</h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <FaSearch className="text-[10px] text-theme-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter links..."
                aria-label="Filter extracted links"
                className="pl-8 pr-3 py-1.5 rounded-full bg-theme-bg/75 border border-theme-border/35 text-xs text-theme-text placeholder:text-theme-muted focus:border-theme-accent focus:outline-none w-44"
              />
            </div>

            <div className="flex p-0.5 rounded-full bg-theme-bg/65 border border-theme-border/35">
              {(["all", "internal", "external"] as const).map((nextScope) => (
                <button
                  key={nextScope}
                  type="button"
                  onClick={() => setScope(nextScope)}
                  aria-pressed={scope === nextScope}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize transition ${
                    scope === nextScope ? "bg-theme-accent text-white" : "text-theme-muted hover:text-theme-text"
                  }`}
                >
                  {nextScope}
                </button>
              ))}
            </div>
          </div>
        </div>

        {visibleLinks.length === 0 ? (
          <p className="text-xs text-theme-muted py-6 text-center">No matching links extracted on this page.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {visibleLinks.map((link) => (
              <div
                key={link.href}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-theme-border/30 bg-theme-bg/55 hover:border-theme-accent/45 transition min-w-0"
              >
                <a
                  href={link.href}
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 min-w-0 flex-1 group"
                >
                  <SiteFavicon urlOrDomain={link.domain} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-theme-text group-hover:text-theme-accent truncate">
                      {link.label}
                    </p>
                    <p className="text-[10px] text-theme-muted truncate">
                      {link.domain} · {link.isExternal ? "External" : "Same site"}
                    </p>
                  </div>
                </a>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <Link
                    to="/search"
                    search={{ q: link.href, type: "search", scrape: true }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-theme-accent/15 hover:bg-theme-accent text-theme-accent hover:text-white text-[10px] font-bold transition"
                    title={`Deep Read ${link.domain}`}
                  >
                    <FaBookOpen className="text-[9px]" />
                    <span>Read</span>
                  </Link>
                  <a
                    href={link.href}
                    rel="noopener noreferrer"
                    aria-label={`Open ${link.label}`}
                    className="p-1.5 rounded-full text-theme-muted hover:text-theme-accent transition"
                  >
                    <FaExternalLinkAlt className="text-[9px]" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {visibleImages.length > 0 && (
        <section className="p-5 sm:p-6 rounded-3xl border border-theme-border/35 bg-theme-card/35 space-y-4">
          <div className="flex items-center gap-2">
            <FaImage className="text-xs text-theme-accent" />
            <h3 className="text-sm font-bold text-theme-text">Extracted Media ({visibleImages.length})</h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {visibleImages.map((img) => (
              <a
                key={img.src}
                href={img.src}
                rel="noopener noreferrer"
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-theme-bg/60 border border-theme-border/30 block"
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  onError={() => setHiddenImages((prev) => ({ ...prev, [img.src]: true }))}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
                <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/85 via-black/45 to-transparent opacity-100 group-hover:opacity-0 transition-opacity">
                  <p className="text-[10px] font-medium text-white truncate">{img.alt}</p>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
