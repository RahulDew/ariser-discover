import React, { useState } from "react";
import { motion } from "framer-motion";
import { NoData } from "../../components/NoData";
import { SiteFavicon } from "../../components/SiteFavicon";
import { sanitizeHttpUrl } from "../../lib/url";
import { buildStableResultKeys } from "../../lib/bento";

interface NewsResult {
  title: string;
  link: string;
  snippet?: string;
  date: string;
  source: string;
  imageUrl?: string;
}

interface NewsResultsProps {
  data: {
    news?: NewsResult[];
  };
  cardVariants: any;
}

const NewsCard: React.FC<{ item: NewsResult; variants: any }> = ({ item, variants }) => {
  const [imgError, setImgError] = useState(false);
  const rawImg = item.imageUrl?.trim() || "";
  const isDataMicroThumb = rawImg.startsWith("data:image/") && rawImg.length < 4000;
  const [lowResThumb, setLowResThumb] = useState(isDataMicroThumb);
  const hasImage = Boolean(rawImg) && !imgError;
  const safeLink = sanitizeHttpUrl(item.link);

  // High-res news image renders as a seamless edge-to-edge card with bottom black overlay
  if (hasImage && !lowResThumb) {
    return (
      <motion.a
        href={safeLink}
        rel="noopener noreferrer"
        variants={variants}
        aria-label={`${item.title} (${item.source})`}
        className="group relative block aspect-[16/10] sm:aspect-[16/9] rounded-3xl overflow-hidden bg-theme-card/50 ring-1 ring-inset ring-theme-border/25 shadow-xs hover:shadow-xl transition-all duration-200"
      >
        <img
          src={rawImg}
          alt={item.title}
          loading="lazy"
          decoding="async"
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth > 0 && e.currentTarget.naturalWidth < 340) {
              setLowResThumb(true);
            }
          }}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Bottom black gradient overlay with article info; hidden on hover for clean photo viewing */}
        <div className="absolute inset-x-0 bottom-0 z-10 pointer-events-none bg-gradient-to-t from-black/90 via-black/60 to-transparent pt-16 px-5 pb-4 flex flex-col justify-end gap-1.5 opacity-100 group-hover:opacity-0 transition-opacity duration-200">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-white/85">
            <SiteFavicon urlOrDomain={item.link} size="sm" />
            <span className="truncate">{item.source}</span>
            <span className="opacity-50">&bull;</span>
            <span className="font-semibold flex-shrink-0">{item.date}</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold font-serif-lumen text-white leading-snug line-clamp-2 drop-shadow-xs">
            {item.title}
          </h3>
          {item.snippet && (
            <p className="text-xs text-white/75 leading-relaxed line-clamp-2">
              {item.snippet}
            </p>
          )}
        </div>
      </motion.a>
    );
  }

  // Serper tiny base64 micro-thumbnails (<340px) stay razor-sharp in a compact framed card alongside headline & favicon
  return (
    <motion.a
      href={safeLink}
      rel="noopener noreferrer"
      variants={variants}
      aria-label={`${item.title} (${item.source})`}
      className="group p-5 rounded-3xl bg-theme-card/45 hover:bg-theme-card/75 ring-1 ring-inset ring-theme-border/25 shadow-xs hover:shadow-md transition-all duration-200 flex items-center justify-between gap-4"
    >
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-center gap-2 text-2xs font-bold uppercase tracking-wider text-theme-accent">
          <SiteFavicon urlOrDomain={item.link} size="sm" />
          <span className="truncate">{item.source}</span>
          <span className="text-theme-text opacity-35 select-none">&bull;</span>
          <span className="text-theme-muted font-semibold flex-shrink-0">{item.date}</span>
        </div>
        <h3 className="text-base sm:text-lg font-bold font-serif-lumen text-theme-text group-hover:text-theme-accent transition-colors duration-200 leading-snug line-clamp-2">
          {item.title}
        </h3>
        {item.snippet && (
          <p className="text-xs sm:text-sm text-theme-text/75 leading-relaxed line-clamp-2">
            {item.snippet}
          </p>
        )}
      </div>

      {hasImage && (
        <div className="w-24 h-24 sm:w-28 sm:h-24 rounded-2xl overflow-hidden bg-theme-card shrink-0 ring-1 ring-inset ring-theme-border/25">
          <img
            src={rawImg}
            alt={item.title}
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      )}
    </motion.a>
  );
};

export const NewsResults: React.FC<NewsResultsProps> = ({ data, cardVariants }) => {
  const newsList = data?.news || [];

  if (newsList.length === 0) {
    return <NoData resultType="news" />;
  }

  const keys = buildStableResultKeys(
    newsList,
    (item) => `${item.link || ""}|${item.title || ""}`
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 animate-fade-in">
      {newsList.map((item, i) => (
        <NewsCard key={keys[i]} item={item} variants={cardVariants} />
      ))}
    </div>
  );
};
