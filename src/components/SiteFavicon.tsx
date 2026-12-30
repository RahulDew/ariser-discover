import React, { useMemo, useState } from "react";
import {
  FaAmazon,
  FaGithub,
  FaGlobe,
  FaImdb,
  FaReddit,
  FaStackOverflow,
  FaWikipediaW,
  FaYoutube,
} from "react-icons/fa";

interface SiteFaviconProps {
  urlOrDomain?: string;
  size?: "sm" | "md";
  className?: string;
}

const getHostname = (raw?: string): string => {
  if (!raw) return "";
  try {
    const normalized = raw.includes("://") ? raw : `https://${raw}`;
    return new URL(normalized).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return raw.replace(/^www\./, "").split("/")[0].toLowerCase();
  }
};

/** Fallback brand glyph or initial when site favicon image is unavailable. */
const BrandIconFallback: React.FC<{ domain: string }> = ({ domain }) => {
  if (domain.includes("youtube.com") || domain === "youtu.be") {
    return <FaYoutube className="text-[#FF0000] text-[12px]" />;
  }
  if (domain.includes("imdb.com")) {
    return <FaImdb className="text-[#D4A000] text-[13px]" />;
  }
  if (domain.includes("wikipedia.org")) {
    return <FaWikipediaW className="text-neutral-800 text-[10px]" />;
  }
  if (domain.includes("reddit.com")) {
    return <FaReddit className="text-[#FF4500] text-[12px]" />;
  }
  if (domain.includes("github.com")) {
    return <FaGithub className="text-neutral-900 text-[12px]" />;
  }
  if (domain.includes("stackoverflow.com")) {
    return <FaStackOverflow className="text-[#F48024] text-[11px]" />;
  }
  if (domain.includes("amazon.")) {
    return <FaAmazon className="text-neutral-900 text-[11px]" />;
  }
  const letter = domain.charAt(0).toUpperCase();
  return letter ? (
    <span className="text-[10px] font-extrabold text-neutral-700 leading-none">
      {letter}
    </span>
  ) : (
    <FaGlobe className="text-neutral-500 text-[10px]" />
  );
};

/** Renders real website favicons (YouTube, IMDb, Wikipedia, etc.) with crisp brand fallback. */
export const SiteFavicon: React.FC<SiteFaviconProps> = ({
  urlOrDomain,
  size = "md",
  className = "",
}) => {
  const domain = useMemo(() => getHostname(urlOrDomain), [urlOrDomain]);
  const [errored, setErrored] = useState(false);

  const sizeClass = size === "sm" ? "w-4 h-4 p-[1px]" : "w-5 h-5 p-[2px]";
  const showImage = Boolean(domain) && !errored;

  return (
    <span
      className={`${sizeClass} rounded-full bg-white/95 ring-1 ring-inset ring-black/10 dark:ring-white/15 inline-flex items-center justify-center overflow-hidden flex-shrink-0 ${className}`}
      aria-hidden="true"
    >
      {showImage ? (
        <img
          src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`}
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth <= 1) {
              setErrored(true);
            }
          }}
          onError={() => setErrored(true)}
          className="w-full h-full object-contain rounded-full"
        />
      ) : (
        <BrandIconFallback domain={domain} />
      )}
    </span>
  );
};
