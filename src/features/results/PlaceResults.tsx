import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  FaCompass,
  FaDirections,
  FaExternalLinkAlt,
  FaGlobe,
  FaMapMarkerAlt,
  FaPhone,
  FaStar,
} from "react-icons/fa";
import { NoData } from "../../components/NoData";
import { buildStableResultKeys } from "../../lib/bento";
import {
  buildAppleMapsUrl,
  buildGoogleMapsDirectionsUrl,
  PlaceResult,
} from "../../lib/maps";

interface PlaceResultsProps {
  data: { places?: PlaceResult[] };
  cardVariants: any;
  resultType?: string;
}

const isSafeExternalUrl = (url?: string): url is string => {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const formatRatingCount = (count?: number): string | null => {
  if (typeof count !== "number" || !Number.isFinite(count) || count <= 0) {
    return null;
  }
  return count.toLocaleString();
};

const formatOpeningHours = (
  hours?: Record<string, string> | string
): string | null => {
  if (!hours) return null;
  if (typeof hours === "string") return hours.trim() || null;
  const entries = Object.entries(hours).filter(([, val]) => Boolean(val));
  if (entries.length === 0) return null;
  const [day, val] = entries[0];
  return `${day}: ${val}`;
};

const PlaceCard: React.FC<{ place: PlaceResult; index: number; variants: any }> = ({
  place,
  index,
  variants,
}) => {
  const [thumbError, setThumbError] = useState(false);
  const rawThumb = place.thumbnailUrl || place.thumbnail;
  const hasThumb = Boolean(rawThumb) && !thumbError;

  const googleDirectionsUrl = useMemo(
    () => buildGoogleMapsDirectionsUrl(place),
    [place]
  );
  const appleMapsUrl = useMemo(() => buildAppleMapsUrl(place), [place]);

  const title = place.title?.trim() || place.address?.trim() || `Place ${index + 1}`;
  const ratingValid =
    typeof place.rating === "number" && Number.isFinite(place.rating) && place.rating > 0;
  const reviewsLabel = formatRatingCount(place.ratingCount);
  const hoursLabel = formatOpeningHours(place.openingHours || place.hours);
  const validWebsite = isSafeExternalUrl(place.website) ? place.website : null;

  return (
    <motion.article
      variants={variants}
      className="group flex flex-col justify-between gap-4 p-5 rounded-3xl border border-theme-border/35 bg-theme-card/60 backdrop-blur-sm shadow-xs hover:shadow-lg hover:border-theme-accent/45 transition-all duration-200 min-w-0"
    >
      <div className="flex items-start justify-between gap-4 min-w-0">
        <div className="space-y-2 min-w-0 flex-1">
          {(place.category || place.priceLevel) && (
            <div className="flex flex-wrap items-center gap-1.5 select-none">
              {place.category && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-theme-accent/10 border border-theme-accent/20 text-theme-accent text-[10px] font-extrabold uppercase tracking-wider">
                  {place.category}
                </span>
              )}
              {place.priceLevel && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-theme-text/5 border border-theme-border/40 text-theme-text/70 text-[10px] font-bold">
                  {place.priceLevel}
                </span>
              )}
            </div>
          )}

          <h3 className="text-base sm:text-lg font-bold font-serif-lumen text-theme-text group-hover:text-theme-accent transition-colors leading-snug">
            {title}
          </h3>

          {ratingValid && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-xs font-bold text-theme-text w-fit">
              <FaStar className="text-amber-500 text-[11px] flex-shrink-0" />
              <span>{place.rating!.toFixed(1)}</span>
              {reviewsLabel && (
                <span className="text-theme-muted font-semibold">
                  ({reviewsLabel})
                </span>
              )}
            </div>
          )}

          {place.address && (
            <p className="text-xs sm:text-sm text-theme-muted leading-relaxed flex items-start gap-1.5">
              <FaMapMarkerAlt className="text-theme-accent text-xs mt-1 flex-shrink-0" />
              <span>{place.address}</span>
            </p>
          )}

          {(place.phoneNumber || hoursLabel) && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-theme-text/60 pt-0.5">
              {place.phoneNumber && (
                <a
                  href={`tel:${place.phoneNumber.replace(/[^+\d]/g, "")}`}
                  className="inline-flex items-center gap-1.5 hover:text-theme-accent transition"
                >
                  <FaPhone className="text-[10px]" />
                  <span>{place.phoneNumber}</span>
                </a>
              )}
              {hoursLabel && <span className="truncate max-w-full">{hoursLabel}</span>}
            </div>
          )}
        </div>

        {hasThumb && (
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-theme-border/35 bg-theme-card/50 shrink-0">
            <img
              src={rawThumb}
              alt={title}
              loading="lazy"
              decoding="async"
              onError={() => setThumbError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-theme-border/35">
        <a
          href={googleDirectionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-theme-accent hover:bg-theme-accent-hover text-white text-xs font-bold shadow-sm hover:-translate-y-0.5 transition-all duration-150"
        >
          <FaDirections className="text-xs" />
          <span>Directions</span>
        </a>

        <a
          href={appleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-theme-border/40 bg-theme-bg/70 hover:border-theme-accent/60 text-theme-text hover:text-theme-accent text-xs font-bold transition"
        >
          <FaCompass className="text-xs" />
          <span>Apple Maps</span>
        </a>

        {validWebsite && (
          <a
            href={validWebsite}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-theme-border/40 bg-theme-bg/70 hover:border-theme-accent/60 text-theme-text hover:text-theme-accent text-xs font-bold transition ml-auto"
          >
            <FaGlobe className="text-[11px]" />
            <span>Website</span>
            <FaExternalLinkAlt className="text-[9px]" />
          </a>
        )}
      </div>
    </motion.article>
  );
};

export const PlaceResults: React.FC<PlaceResultsProps> = ({
  data,
  cardVariants,
  resultType = "places",
}) => {
  const placesList = data?.places || [];

  const stableKeys = useMemo(
    () =>
      buildStableResultKeys(
        placesList,
        (place) => place.placeId || place.cid || `${place.title || ""}|${place.address || ""}`
      ),
    [placesList]
  );

  if (placesList.length === 0) {
    return <NoData resultType={resultType} />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in min-w-0">
      {placesList.map((place, i) => (
        <PlaceCard
          key={stableKeys[i]}
          place={place}
          index={i}
          variants={cardVariants}
        />
      ))}
    </div>
  );
};
