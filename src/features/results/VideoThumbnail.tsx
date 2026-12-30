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
  const exhausted = candidateIndex >= candidates.length;

  useEffect(() => {
    if (exhausted) {
      onAllFailed?.();
    }
  }, [exhausted, onAllFailed]);

  const advanceCandidate = () => {
    setCandidateIndex((prev) => prev + 1);
  };

  if (!activeSrc) {
    return <>{fallback}</>;
  }

  const isYtProbe = activeSrc.includes("i.ytimg.com/vi/");

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      onLoad={(e) => {
        const img = e.currentTarget;
        // YouTube returns a 120x90 grey stub when requested resolution is missing
        if (isYtProbe && img.naturalWidth > 0 && img.naturalWidth <= 120) {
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
