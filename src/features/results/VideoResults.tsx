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

export interface VideoResult {
  title: string;
  link: string;
  snippet: string;
  imageUrl?: string;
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

  useEffect(() => {
    registerFlipTarget(index, flipTargetRef.current);
    return () => registerFlipTarget(index, null);
  }, [index, registerFlipTarget]);

  const playable = useMemo(() => isPlayableVideoUrl(vid.link), [vid.link]);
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
    if (!finePointer || reducedMotion || !playable || previewErrored) return;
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
  const showMutedPreview = inView && isHoveredPreview && playable && !previewErrored;

  return (
    <motion.article
      ref={cardRef}
      variants={variants}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={`group flex flex-col min-w-0 rounded-2xl overflow-hidden border border-theme-border bg-theme-card/80 shadow-xs hover:shadow-lg hover:border-theme-accent/50 transition-[border-color,box-shadow] duration-200 ${spanClasses}`}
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
        className={`relative w-full bg-black overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent focus-visible:ring-inset cursor-pointer ${
          isFeatured ? "aspect-video sm:aspect-[21/10]" : "aspect-video"
        }`}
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
          </div>
        )}

        <div
          className={`absolute inset-0 z-20 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-opacity duration-200 ${
            showMutedPreview ? "opacity-0" : "opacity-100"
          }`}
        >
          <div className="w-11 h-11 bg-theme-accent text-white rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-150">
            <FaPlay className="text-sm ml-0.5" />
          </div>
        </div>

        {showMutedPreview && (
          <span className="absolute top-2 left-2 z-20 px-2 py-0.5 rounded-full bg-black/70 text-white text-[9px] font-bold uppercase tracking-wider backdrop-blur-sm">
            Preview · Muted
          </span>
        )}

        {vid.duration && (
          <span className="absolute bottom-2 right-2 z-20 bg-black/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded select-none pointer-events-none">
            {vid.duration}
          </span>
        )}
        </div>
      </button>

      <div className="p-3.5 flex flex-col gap-2.5 flex-grow justify-between min-w-0">
        <div className="space-y-1 min-w-0">
          <a
            href={vid.link}
            target="_blank"
            rel="noopener noreferrer"
            className="block focus:outline-none focus-visible:underline"
          >
            <h3 className="text-xs sm:text-sm font-bold text-theme-text group-hover:text-theme-accent transition-colors duration-150 leading-snug line-clamp-2">
              {vid.title}
            </h3>
          </a>
          <p className="text-[11px] text-theme-text/55 font-medium truncate">
            {vid.channel ? `${vid.channel} · ${vid.source}` : vid.source}
            {vid.date && ` · ${vid.date}`}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="w-fit inline-flex items-center px-2 py-0.5 bg-theme-accent/10 border border-theme-accent/20 rounded-full text-[9px] font-extrabold uppercase tracking-widest text-theme-accent select-none leading-none">
            {playable ? provider : "Video"}
          </span>
          <a
            href={vid.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${vid.title} on ${vid.source}`}
            className="inline-flex items-center gap-1 text-[10px] font-bold text-theme-text/55 hover:text-theme-accent transition"
          >
            <span>Open</span>
            <FaExternalLinkAlt className="text-[8px]" />
          </a>
        </div>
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
