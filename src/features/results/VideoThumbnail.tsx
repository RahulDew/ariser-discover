import React, { useEffect, useMemo, useState } from "react";
import { getVideoThumbnailCandidates } from "../../lib/video";

interface VideoThumbnailProps {
  link?: string;
  imageUrl?: string;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
  fallback?: React.ReactNode;
  onDimensions?: (dims: { width: number; height: number }) => void;
  onAllFailed?: () => void;
}

/**
 * Progressive HD video thumbnail image that upgrades low-resolution SERP
 * thumbnails to provider HD sources (e.g. YouTube maxresdefault) and gracefully
 * cascades past 120px placeholder images or 404 errors.
 */
export const VideoThumbnail: React.FC<VideoThumbnailProps> = ({
  link,
  imageUrl,
  alt,
  className = "w-full h-full object-cover",
  loading = "lazy",
  fallback = null,
  onDimensions,
  onAllFailed,
}) => {
  const candidates = useMemo(
    () => getVideoThumbnailCandidates(link, imageUrl),
    [link, imageUrl]
  );
  const candidatesKey = candidates.join("|");
  const [candidateIndex, setCandidateIndex] = useState(0);

  useEffect(() => {
    setCandidateIndex(0);
  }, [candidatesKey]);

  const activeSrc = candidates[candidateIndex];

  const advanceCandidate = () => {
    setCandidateIndex((prev) => {
      const next = prev + 1;
      if (next >= candidates.length) {
        onAllFailed?.();
      }
      return next;
    });
  };

  if (!activeSrc) {
    return <>{fallback}</>;
  }

  const isHighResProbe =
    activeSrc.includes("/maxresdefault.jpg") || activeSrc.includes("/sddefault.jpg");

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      onLoad={(e) => {
        const img = e.currentTarget;
        // YouTube returns a 120x90 grey stub when maxres/sd resolution does not exist
        if (
          isHighResProbe &&
          img.naturalWidth > 0 &&
          img.naturalWidth <= 120 &&
          candidateIndex + 1 < candidates.length
        ) {
          advanceCandidate();
          return;
        }
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          onDimensions?.({ width: img.naturalWidth, height: img.naturalHeight });
        }
      }}
      onError={advanceCandidate}
      className={className}
    />
  );
};
