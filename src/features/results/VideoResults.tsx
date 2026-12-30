import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import ReactPlayer from "react-player";
import { FaExternalLinkAlt, FaPlay, FaVideo } from "react-icons/fa";
import { NoData } from "../../components/NoData";
import {
  buildStableResultKeys,
  getVideoBentoSpanClasses,
  getVideoBentoVariant,
} from "../../lib/bento";
import { Flip, useMotionCapabilities } from "../../lib/motion";
import {
  detectVideoProvider,
  getVideoThumbnailCandidates,
  HIGH_QUALITY_PLAYER_CONFIG,
  isPlayableVideoUrl,
  requestPreferredPlaybackQuality,
} from "../../lib/video";
import { VideoThumbnail } from "./VideoThumbnail";
import { VideoViewer } from "./VideoViewer";
import { sanitizeHttpUrl } from "../../lib/url";

export interface VideoResult {
  title: string;
  link: string;
  snippet: string;
  imageUrl?: string;
  videoUrl?: string;
  duration?: string;
  source: string;
  channel?: string;
  date?: string;
  imageWidth?: number;
  imageHeight?: number;
}

interface VideoResultsProps {
  data: { videos?: VideoResult[] };
  cardVariants: any;
}

const HOVER_PREVIEW_DELAY_MS = 350;

/** Fallback thumbnail shown when no imageUrl or it fails to load */
const VideoFallback: React.FC<{ title: string; source: string }> = ({
  title,
  source,
}) => (
  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-theme-card to-theme-bg gap-2.5 px-4">
    <div className="w-11 h-11 rounded-2xl bg-theme-accent/15 border border-theme-accent/25 flex items-center justify-center">
      <FaVideo className="text-theme-accent text-base" />
    </div>
    <p className="text-xs text-theme-text/75 font-semibold text-center line-clamp-2 leading-snug max-w-[85%]">
      {title}
    </p>
    <span className="text-[9px] text-theme-muted uppercase tracking-widest font-extrabold">
      {source}
    </span>
  </div>
);

interface VideoCardProps {
  vid: VideoResult;
  index: number;
  spanClasses: string;
  isFeatured: boolean;
  variants: any;
  finePointer: boolean;
  reducedMotion: boolean;
  isHoveredPreview: boolean;
  onRequestHoverPreview: (index: number | null) => void;
  onOpenCard: (index: number) => void;
  onNaturalDimensions?: (index: number, dims: { width: number; height: number }) => void;
  registerFlipTarget: (index: number, el: HTMLDivElement | null) => void;
  registerTriggerEl: (index: number, el: HTMLButtonElement | null) => void;
}

/** Single Bento video card with IntersectionObserver lazy thumbnail and 350ms muted hover preview */
const VideoCard: React.FC<VideoCardProps> = ({
  vid,
  index,
  spanClasses,
  isFeatured,
  variants,
  finePointer,
  reducedMotion,
  isHoveredPreview,
  onRequestHoverPreview,
  onOpenCard,
  onNaturalDimensions,
  registerFlipTarget,
  registerTriggerEl,
}) => {
  const cardRef = useRef<HTMLElement>(null);
  const flipTargetRef = useRef<HTMLDivElement>(null);
  const previewPlayerRef = useRef<ReactPlayer | null>(null);
  const hoverTimerRef = useRef<number | null>(null);
  const [inView, setInView] = useState(false);
  const [thumbError, setThumbError] = useState(false);
  const [previewErrored, setPreviewErrored] = useState(false);
  const [nativeVideoErrored, setNativeVideoErrored] = useState(false);

  useEffect(() => {
    registerFlipTarget(index, flipTargetRef.current);
    return () => registerFlipTarget(index, null);
  }, [index, registerFlipTarget]);

  const playable = useMemo(() => isPlayableVideoUrl(vid.link), [vid.link]);
  const hasNativeVideoPreview = Boolean(vid.videoUrl?.trim()) && !nativeVideoErrored;
  const canHoverPreview = hasNativeVideoPreview || (playable && !previewErrored);
  const provider = useMemo(() => detectVideoProvider(vid.link), [vid.link]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearHoverTimer, [clearHoverTimer]);

  const handlePointerEnter = (e: React.PointerEvent<HTMLElement>) => {
    if (!finePointer || reducedMotion || !canHoverPreview) return;
    if (e.pointerType !== "mouse") return;
    clearHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      onRequestHoverPreview(index);
    }, HOVER_PREVIEW_DELAY_MS);
  };

  const handlePointerLeave = () => {
    clearHoverTimer();
    if (isHoveredPreview) {
      onRequestHoverPreview(null);
    }
  };

  const hasThumb =
    useMemo(() => getVideoThumbnailCandidates(vid.link, vid.imageUrl).length > 0, [vid.link, vid.imageUrl]) &&
    !thumbError;
  const showMutedPreview = inView && isHoveredPreview && canHoverPreview;

  const canHideOverlay = hasThumb;
  const hideOverlayClasses =
    showMutedPreview
      ? "opacity-0 pointer-events-none"
      : canHideOverlay
      ? "opacity-100 group-hover:opacity-0 group-hover:pointer-events-none"
      : "opacity-100";

  return (
    <motion.article
      ref={cardRef}
      variants={variants}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={`group relative min-w-0 rounded-2xl overflow-hidden bg-theme-card/55 ring-1 ring-inset ring-theme-border/30 shadow-xs hover:shadow-xl transition-shadow duration-200 ${
        isFeatured ? "aspect-video sm:aspect-[21/10]" : "aspect-video"
      } ${spanClasses}`}
    >
      <button
        ref={(el) => registerTriggerEl(index, el)}
        type="button"
        onClick={() => {
          clearHoverTimer();
          onRequestHoverPreview(null);
          onOpenCard(index);
        }}
        aria-label={`Play video: ${vid.title}`}
        className="relative block w-full h-full bg-theme-card/55 overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent focus-visible:ring-inset cursor-pointer"
      >
        <div ref={flipTargetRef} className="relative w-full h-full overflow-hidden">
        {inView && hasThumb ? (
          <VideoThumbnail
            link={vid.link}
            imageUrl={vid.imageUrl}
            alt={vid.title}
            loading="lazy"
            fallback={<VideoFallback title={vid.title} source={vid.source} />}
            onDimensions={(dims) => onNaturalDimensions?.(index, dims)}
            onAllFailed={() => setThumbError(true)}
            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
          />
        ) : (
          <VideoFallback title={vid.title} source={vid.source} />
        )}

        {showMutedPreview && (
          <div className="absolute inset-0 z-10 pointer-events-none bg-black">
            {hasNativeVideoPreview ? (
              <video
                src={vid.videoUrl}
                autoPlay
                muted
                loop
                playsInline
                onError={() => setNativeVideoErrored(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <ReactPlayer
                ref={previewPlayerRef}
                url={vid.link}
                playing
                muted
                controls={false}
                playsinline
                width="100%"
                height="100%"
                config={HIGH_QUALITY_PLAYER_CONFIG}
                onReady={() => requestPreferredPlaybackQuality(previewPlayerRef.current, "hd720")}
                onError={() => {
                  setPreviewErrored(true);
                  onRequestHoverPreview(null);
                }}
              />
            )}
          </div>
        )}

        <div
          className={`absolute inset-0 z-20 flex items-center justify-center transition-opacity duration-200 pointer-events-none ${hideOverlayClasses}`}
        >
          <div className="w-11 h-11 bg-theme-accent/95 text-white rounded-full flex items-center justify-center shadow-lg">
            <FaPlay className="text-sm ml-0.5" />
          </div>
        </div>
        </div>
      </button>

      {/* Bottom dark gradient + video info inside card; hidden on hover/preview for unobstructed viewing */}
      <div
        className={`absolute inset-x-0 bottom-0 z-20 pointer-events-none bg-gradient-to-t from-black/90 via-black/55 to-transparent pt-12 px-3.5 pb-3 flex items-end justify-between gap-2.5 transition-opacity duration-200 ${hideOverlayClasses}`}
      >
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-1.5 select-none">
            <span className="inline-flex items-center px-2 py-0.5 bg-white/15 backdrop-blur-xs rounded-full text-[9px] font-extrabold uppercase tracking-widest text-white leading-none">
              {playable ? provider : "Video"}
            </span>
            {vid.duration && (
              <span className="bg-black/65 text-white text-[10px] font-bold px-1.5 py-0.5 rounded leading-none">
                {vid.duration}
              </span>
            )}
          </div>
          <h3 className="text-xs sm:text-sm font-bold text-white leading-snug line-clamp-2 drop-shadow-xs">
            {vid.title}
          </h3>
          <p className="text-[11px] text-white/75 font-medium truncate">
            {vid.channel ? `${vid.channel} · ${vid.source}` : vid.source}
            {vid.date && ` · ${vid.date}`}
          </p>
        </div>

        <a
          href={sanitizeHttpUrl(vid.link)}
          rel="noopener noreferrer"
          aria-label={`Open ${vid.title} on ${vid.source}`}
          onClick={(e) => e.stopPropagation()}
          className={`p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/15 transition flex-shrink-0 ${
            showMutedPreview
              ? "pointer-events-none"
              : canHideOverlay
              ? "pointer-events-auto group-hover:pointer-events-none"
              : "pointer-events-auto"
          }`}
        >
          <FaExternalLinkAlt className="text-[10px]" />
        </a>
      </div>
    </motion.article>
  );
};

export const VideoResults: React.FC<VideoResultsProps> = ({
  data,
  cardVariants,
}) => {
  const videosList = data?.videos || [];
  const { finePointer, reducedMotion } = useMotionCapabilities();
  const [hoveredPreviewIdx, setHoveredPreviewIdx] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [naturalDimsMap, setNaturalDimsMap] = useState<Record<number, { width: number; height: number }>>({});
  const flipTargetsRef = useRef<Map<number, HTMLDivElement | null>>(new Map());
  const triggerElsRef = useRef<Map<number, HTMLButtonElement | null>>(new Map());
  const pendingFlipStateRef = useRef<Flip.FlipState | null>(null);

  const stableKeys = useMemo(
    () =>
      buildStableResultKeys(
        videosList,
        (vid) => `${vid.link || ""}|${vid.title || ""}`
      ),
    [videosList]
  );

  const resultsIdentity = stableKeys.join("::");

  useEffect(() => {
    setHoveredPreviewIdx(null);
    setSelectedIndex(null);
    setNaturalDimsMap({});
    pendingFlipStateRef.current = null;
  }, [resultsIdentity]);

  const registerFlipTarget = useCallback((index: number, el: HTMLDivElement | null) => {
    flipTargetsRef.current.set(index, el);
  }, []);

  const registerTriggerEl = useCallback((index: number, el: HTMLButtonElement | null) => {
    triggerElsRef.current.set(index, el);
  }, []);

  const handleNaturalDimensions = useCallback((index: number, dims: { width: number; height: number }) => {
    setNaturalDimsMap((prev) => ({ ...prev, [index]: dims }));
  }, []);

  const handleOpenCard = useCallback(
    (index: number) => {
      const flipEl = flipTargetsRef.current.get(index);
      if (flipEl && !reducedMotion) {
        try {
          pendingFlipStateRef.current = Flip.getState(flipEl);
        } catch {
          pendingFlipStateRef.current = null;
        }
      } else {
        pendingFlipStateRef.current = null;
      }
      setSelectedIndex(index);
    },
    [reducedMotion]
  );

  const handleCloseViewer = useCallback(() => {
    setSelectedIndex(null);
    pendingFlipStateRef.current = null;
  }, []);

  if (videosList.length === 0) {
    return <NoData resultType="videos" />;
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 grid-flow-dense gap-3 md:gap-4 animate-fade-in min-w-0">
        {videosList.map((vid, i) => {
          const variant = getVideoBentoVariant(i);
          const spanClasses = getVideoBentoSpanClasses(variant);
          const isFeatured = variant === "featured" || variant === "wide";

          return (
            <VideoCard
              key={stableKeys[i]}
              vid={vid}
              index={i}
              spanClasses={spanClasses}
              isFeatured={isFeatured}
              variants={cardVariants}
              finePointer={finePointer}
              reducedMotion={reducedMotion}
              isHoveredPreview={hoveredPreviewIdx === i && selectedIndex === null}
              onRequestHoverPreview={setHoveredPreviewIdx}
              onOpenCard={handleOpenCard}
              onNaturalDimensions={handleNaturalDimensions}
              registerFlipTarget={registerFlipTarget}
              registerTriggerEl={registerTriggerEl}
            />
          );
        })}
      </div>

      {selectedIndex !== null && videosList[selectedIndex] && (
        <VideoViewer
          videos={videosList}
          selectedIndex={selectedIndex}
          initialFlipState={pendingFlipStateRef.current}
          naturalDimsMap={naturalDimsMap}
          onSelectIndex={setSelectedIndex}
          onCloseComplete={handleCloseViewer}
          getFlipTargetEl={(idx) => flipTargetsRef.current.get(idx) || null}
          getTriggerEl={(idx) => triggerElsRef.current.get(idx) || null}
        />
      )}
    </>
  );
};
