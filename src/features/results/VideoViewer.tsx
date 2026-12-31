import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import ReactPlayer from "react-player";
import {
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
  FaChevronUp,
  FaExternalLinkAlt,
  FaTimes,
  FaVideo,
} from "react-icons/fa";
import { Flip, gsap, MOTION_CONFIG, useGSAP, useMotionCapabilities } from "../../lib/motion";
import { lockBodyScroll, safeRestoreFocus, trapFocusKeyDown } from "../../lib/a11y";
import {
  detectVideoOrientation,
  detectVideoProvider,
  HIGH_QUALITY_PLAYER_CONFIG,
  isPlayableVideoUrl,
  requestPreferredPlaybackQuality,
} from "../../lib/video";
import { useSwipeGesture } from "../../hooks/useSwipeGesture";
import { useModalHistoryClose } from "../../hooks/useModalHistoryClose";
import { sanitizeHttpUrl } from "../../lib/url";
import { VideoEmbedFallback, VideoPlayerControls } from "./VideoPlayerControls";
import { VideoThumbnail } from "./VideoThumbnail";
import type { VideoResult } from "./VideoResults";

export interface VideoViewerProps {
  videos: VideoResult[];
  selectedIndex: number;
  initialFlipState: Flip.FlipState | null;
  naturalDimsMap: Record<number, { width: number; height: number }>;
  onSelectIndex: (nextIndex: number) => void;
  onCloseComplete: () => void;
  getFlipTargetEl: (index: number) => HTMLElement | null;
  getTriggerEl: (index: number) => HTMLElement | null;
}

export const VideoViewer: React.FC<VideoViewerProps> = ({
  videos,
  selectedIndex,
  initialFlipState,
  naturalDimsMap,
  onSelectIndex,
  onCloseComplete,
  getFlipTargetEl,
  getTriggerEl,
}) => {
  const { reducedMotion } = useMotionCapabilities();
  const dialogRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const gestureTrackRef = useRef<HTMLDivElement>(null);
  const flipShellRef = useRef<HTMLDivElement>(null);
  const playerWrapperRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<ReactPlayer | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const isClosingRef = useRef(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const selectedIndexRef = useRef(selectedIndex);
  selectedIndexRef.current = selectedIndex;

  const activeVideo = videos[selectedIndex];
  const prevVideo = selectedIndex > 0 ? videos[selectedIndex - 1] : null;
  const nextVideo = selectedIndex < videos.length - 1 ? videos[selectedIndex + 1] : null;

  const playable = useMemo(() => isPlayableVideoUrl(activeVideo?.link), [activeVideo?.link]);
  const provider = useMemo(() => detectVideoProvider(activeVideo?.link), [activeVideo?.link]);
  const orientation = useMemo(
    () => (activeVideo ? detectVideoOrientation(activeVideo, naturalDimsMap[selectedIndex]) : "unknown"),
    [activeVideo, naturalDimsMap, selectedIndex]
  );

  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [playedSeconds, setPlayedSeconds] = useState(0);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [flipSettled, setFlipSettled] = useState(() => reducedMotion || !initialFlipState);
  const [embedErrorMap, setEmbedErrorMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setPlayedSeconds(0);
    setDurationSeconds(0);
    setIsSeeking(false);
    setPlaying(playable);
  }, [selectedIndex, playable]);

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) setPlaying(false);
    };
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("visibilitychange", onVis);
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      document.removeEventListener("fullscreenchange", onFs);
    };
  }, []);

  const requestCloseRef = useRef<() => void>(() => {});
  const { consumeHistoryOnClose } = useModalHistoryClose({
    onBackClose: () => requestCloseRef.current(),
  });

  const finalizeClose = useCallback(() => {
    const restoreTarget = getTriggerEl(selectedIndexRef.current) || previousFocusRef.current;
    consumeHistoryOnClose();
    onCloseComplete();
    requestAnimationFrame(() => safeRestoreFocus(restoreTarget));
  }, [consumeHistoryOnClose, getTriggerEl, onCloseComplete]);

  const requestClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    setPlaying(false);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});

    if (gestureTrackRef.current) {
      gsap.killTweensOf(gestureTrackRef.current);
      gsap.set(gestureTrackRef.current, { x: 0, y: 0 });
    }
    const shellEl = flipShellRef.current;
    const backdropEl = backdropRef.current;
    const targetThumb = getFlipTargetEl(selectedIndexRef.current);

    if (targetThumb && shellEl && !reducedMotion) {
      const pre = targetThumb.getBoundingClientRect();
      if (pre.top < 16 || pre.bottom > window.innerHeight - 16 || pre.left < 0 || pre.right > window.innerWidth) {
        targetThumb.scrollIntoView?.({ behavior: "auto", block: "nearest", inline: "nearest" });
      }
      const rect = targetThumb.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight) {
        gsap.killTweensOf(shellEl);
        if (backdropEl) {
          gsap.killTweensOf(backdropEl);
          gsap.to(backdropEl, { opacity: 0, duration: 0.28, ease: "power2.in" });
        }
        const tween = Flip.fit(shellEl, targetThumb, { scale: true, duration: 0.36, ease: MOTION_CONFIG.viewerEase, onComplete: finalizeClose });
        if (!tween) finalizeClose();
        return;
      }
    }

    if (backdropEl && !reducedMotion) {
      gsap.to(backdropEl, { opacity: 0, duration: MOTION_CONFIG.viewerCloseFallbackDuration, onComplete: finalizeClose });
      return;
    }
    finalizeClose();
  }, [finalizeClose, getFlipTargetEl, reducedMotion]);

  useEffect(() => {
    requestCloseRef.current = requestClose;
  }, [requestClose]);

  const navigateBy = useCallback(
    (delta: -1 | 1) => {
      if (isClosingRef.current) return;
      const nextIdx = selectedIndexRef.current + delta;
      if (nextIdx < 0 || nextIdx >= videos.length) return;
      setPlaying(false);
      onSelectIndex(nextIdx);
    },
    [onSelectIndex, videos.length]
  );

  const toggleFullscreen = useCallback(() => {
    const target = playerWrapperRef.current || dialogRef.current;
    if (!target) return;
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    else target.requestFullscreen?.().catch(() => {});
  }, []);

  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const unlock = lockBodyScroll();
    const shellEl = flipShellRef.current;
    const trackEl = gestureTrackRef.current;
    const backdropEl = backdropRef.current;
    const raf = requestAnimationFrame(() => closeButtonRef.current?.focus({ preventScroll: true }));
    return () => {
      cancelAnimationFrame(raf);
      unlock();
      if (shellEl) gsap.killTweensOf(shellEl);
      if (trackEl) gsap.killTweensOf(trackEl);
      if (backdropEl) gsap.killTweensOf(backdropEl);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); requestClose(); return; }
      if (e.key === "Tab") { trapFocusKeyDown(e, dialogRef.current); return; }
      if (e.key === "ArrowLeft" || (orientation === "portrait" && e.key === "ArrowUp")) { e.preventDefault(); navigateBy(-1); }
      else if (e.key === "ArrowRight" || (orientation === "portrait" && e.key === "ArrowDown")) { e.preventDefault(); navigateBy(1); }
      else if ((e.key === " " || e.key.toLowerCase() === "k") && playable) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag !== "INPUT" && tag !== "BUTTON" && tag !== "A") { e.preventDefault(); setPlaying((p) => !p); }
      } else if (e.key.toLowerCase() === "m") setMuted((m) => !m);
      else if (e.key.toLowerCase() === "f" && playable) toggleFullscreen();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigateBy, orientation, playable, requestClose, toggleFullscreen]);

  useEffect(() => {
    if (flipSettled) return;
    const timer = window.setTimeout(() => setFlipSettled(true), 450);
    return () => window.clearTimeout(timer);
  }, [flipSettled]);

  useGSAP(
    () => {
      const shellEl = flipShellRef.current;
      const backdropEl = backdropRef.current;
      if (!shellEl || !backdropEl) return;
      if (reducedMotion) {
        gsap.set([backdropEl, shellEl], { opacity: 1, clearProps: "transform" });
        setFlipSettled(true);
        return;
      }
      gsap.from(backdropEl, { opacity: 0, duration: 0.25, ease: "power2.out", clearProps: "opacity" });
      if (initialFlipState) {
        try {
          const vars = Flip.fit(shellEl, initialFlipState, { scale: true, getVars: true }) as Flip.FitReturnVars;
          if (vars && Number.isFinite(vars.x) && Number.isFinite(vars.y)) {
            gsap.from(shellEl, {
              x: vars.x,
              y: vars.y,
              scaleX: vars.scaleX ?? 1,
              scaleY: vars.scaleY ?? 1,
              duration: MOTION_CONFIG.viewerDuration,
              ease: MOTION_CONFIG.viewerEase,
              clearProps: "transform",
              onComplete: () => setFlipSettled(true),
            });
            return;
          }
        } catch { /* fallback below */ }
      }
      gsap.from(shellEl, {
        scale: 0.94,
        opacity: 0,
        duration: 0.26,
        ease: MOTION_CONFIG.viewerSnapEase,
        clearProps: "transform,opacity",
        onComplete: () => setFlipSettled(true),
      });
    },
    { scope: dialogRef, dependencies: [] }
  );

  const isPortrait = orientation === "portrait";
  const canPrev = selectedIndex > 0;
  const canNext = selectedIndex < videos.length - 1;

  const { touchActionClass, handlers: swipeHandlers } = useSwipeGesture(gestureTrackRef, {
    axis: isPortrait ? "vertical" : "horizontal",
    canPrev,
    canNext,
    disabled: !activeVideo || isClosingRef.current,
    reducedMotion,
    onPrev: () => navigateBy(-1),
    onNext: () => navigateBy(1),
  });

  if (!activeVideo) return null;
  const isEmbedFailed = !playable || !!embedErrorMap[activeVideo.link];
  const PrevIcon = isPortrait ? FaChevronUp : FaChevronLeft;
  const NextIcon = isPortrait ? FaChevronDown : FaChevronRight;
  const safeVideoLink = sanitizeHttpUrl(activeVideo.link);

  const renderNeighbor = (video: VideoResult | null, label: string, posClass: string, delta: -1 | 1) =>
    video ? (
      <button type="button" onClick={() => navigateBy(delta)} aria-label={`${label}: ${video.title}`} className={`hidden md:flex absolute z-0 rounded-2xl overflow-hidden border border-white/20 bg-neutral-900/80 opacity-40 hover:opacity-70 transition duration-200 scale-90 ${posClass}`}>
        <VideoThumbnail
          link={video.link}
          imageUrl={video.imageUrl}
          alt=""
          className="w-full h-full object-cover"
          fallback={<div className="w-full h-full flex items-center justify-center text-white/30"><FaVideo /></div>}
        />
      </button>
    ) : null;

  return createPortal(
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={activeVideo.title || "Video viewer"} tabIndex={-1} className="fixed inset-0 z-50 flex flex-col justify-between p-3 sm:p-6 outline-none select-none">
      <div ref={backdropRef} onClick={requestClose} className="absolute inset-0 bg-neutral-950/95 backdrop-blur-xl">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 50% 42%, rgb(var(--rgb-accent) / 0.14), transparent 62%)",
          }}
        />
      </div>

      <div className="relative z-20 flex items-center justify-between gap-3 max-w-6xl w-full mx-auto">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-xs font-extrabold">{selectedIndex + 1} / {videos.length}</span>
          <span className="hidden sm:inline-flex px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/80 text-xs font-semibold truncate max-w-[200px]">{provider}</span>
        </div>
        <div className="flex items-center gap-2">
          <a href={safeVideoLink} rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-theme-accent hover:bg-theme-accent-hover text-white text-xs font-bold shadow-lg transition">
            <span>Open {provider}</span><FaExternalLinkAlt className="text-[10px]" />
          </a>
          <button ref={closeButtonRef} type="button" onClick={requestClose} aria-label="Close video viewer" className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center transition">
            <FaTimes className="text-sm" />
          </button>
        </div>
      </div>

      <div
        className={`relative z-10 flex-1 min-h-0 flex items-center justify-center w-full max-w-6xl mx-auto my-3 overflow-hidden ${touchActionClass}`}
        {...swipeHandlers}
        onClick={(e) => { if (e.target === e.currentTarget) requestClose(); }}
      >
        {renderNeighbor(prevVideo, "Previous video", isPortrait ? "w-44 h-24 -translate-y-[44vh]" : "w-64 aspect-video -translate-x-[38vw]", -1)}
        {renderNeighbor(nextVideo, "Next video", isPortrait ? "w-44 h-24 translate-y-[44vh]" : "w-64 aspect-video translate-x-[38vw]", 1)}

        <div ref={gestureTrackRef} className="relative z-20 flex items-center justify-center will-change-transform">
          <div ref={flipShellRef} className={`flex flex-col rounded-2xl overflow-hidden border border-white/20 bg-neutral-950 shadow-2xl ${isPortrait ? "w-[min(86vw,400px)]" : "w-[min(94vw,1040px)]"}`}>
          <div ref={playerWrapperRef} className={`relative w-full bg-black ${isPortrait ? "aspect-[9/16] max-h-[66vh]" : "aspect-video max-h-[70vh]"}`}>
            {!isEmbedFailed ? (
              flipSettled ? (
                <ReactPlayer
                  key={`${selectedIndex}-${activeVideo.link}`}
                  ref={playerRef}
                  url={activeVideo.link}
                  playing={playing}
                  muted={muted}
                  controls={false}
                  playsinline
                  stopOnUnmount
                  width="100%"
                  height="100%"
                  config={HIGH_QUALITY_PLAYER_CONFIG}
                  onReady={() => requestPreferredPlaybackQuality(playerRef.current, "hd1080")}
                  onPlay={() => {
                    setPlaying(true);
                    requestPreferredPlaybackQuality(playerRef.current, "hd1080");
                  }}
                  onPause={() => setPlaying(false)}
                  onDuration={setDurationSeconds}
                  onProgress={(state) => { if (!isSeeking) setPlayedSeconds(state.playedSeconds); }}
                  onError={() => setEmbedErrorMap((prev) => ({ ...prev, [activeVideo.link]: true }))}
                />
              ) : (
                <VideoThumbnail
                  link={activeVideo.link}
                  imageUrl={activeVideo.imageUrl}
                  alt={activeVideo.title}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              )
            ) : (
              <VideoEmbedFallback title={activeVideo.title} source={activeVideo.source} provider={provider} link={activeVideo.link} imageUrl={activeVideo.imageUrl} />
            )}
          </div>
          {!isEmbedFailed && (
            <VideoPlayerControls
              playing={playing}
              muted={muted}
              playedSeconds={playedSeconds}
              durationSeconds={durationSeconds}
              fallbackDurationLabel={activeVideo.duration}
              isFullscreen={isFullscreen}
              canFullscreen={typeof document !== "undefined" && Boolean(document.fullscreenEnabled)}
              onTogglePlay={() => setPlaying((p) => !p)}
              onToggleMute={() => setMuted((m) => !m)}
              onSeekStart={() => setIsSeeking(true)}
              onSeekChange={setPlayedSeconds}
              onSeekCommit={(sec) => { setIsSeeking(false); playerRef.current?.seekTo(sec, "seconds"); }}
              onToggleFullscreen={toggleFullscreen}
            />
          )}
          </div>
        </div>

        <button type="button" onClick={() => navigateBy(-1)} disabled={!canPrev} aria-label="Previous video" className="hidden sm:flex absolute left-2 z-30 w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 border border-white/10 text-white items-center justify-center disabled:opacity-25"><PrevIcon className="text-sm" /></button>
        <button type="button" onClick={() => navigateBy(1)} disabled={!canNext} aria-label="Next video" className="hidden sm:flex absolute right-2 z-30 w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 border border-white/10 text-white items-center justify-center disabled:opacity-25"><NextIcon className="text-sm" /></button>
      </div>

      <div className="relative z-20 max-w-3xl w-full mx-auto bg-neutral-900/90 border border-white/10 backdrop-blur-md rounded-2xl px-4 py-3 text-white shadow-2xl flex items-center justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <h2 className="text-xs sm:text-sm font-bold text-white line-clamp-1">{activeVideo.title}</h2>
          <p className="text-[11px] text-white/70 truncate">{activeVideo.channel ? `${activeVideo.channel} · ${activeVideo.source}` : activeVideo.source}{activeVideo.date && ` · ${activeVideo.date}`}</p>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white/50 flex-shrink-0">
          <span>{isPortrait ? "Swipe ↑ ↓" : "Swipe ← →"}</span>
          <span>·</span>
          <span>Esc Close</span>
        </div>
        <div className="flex sm:hidden items-center gap-1.5 flex-shrink-0">
          <button type="button" onClick={() => navigateBy(-1)} disabled={!canPrev} aria-label="Previous video" className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center disabled:opacity-30"><PrevIcon className="text-xs" /></button>
          <button type="button" onClick={() => navigateBy(1)} disabled={!canNext} aria-label="Next video" className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center disabled:opacity-30"><NextIcon className="text-xs" /></button>
        </div>
      </div>
    </div>,
    document.body
  );
};
