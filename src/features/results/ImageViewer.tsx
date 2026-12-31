import React, { useEffect, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  FaChevronLeft,
  FaChevronRight,
  FaExternalLinkAlt,
  FaImage,
  FaTimes,
} from "react-icons/fa";
import {
  Flip,
  gsap,
  MOTION_CONFIG,
  useGSAP,
  useMotionCapabilities,
} from "../../lib/motion";
import {
  lockBodyScroll,
  safeRestoreFocus,
  trapFocusKeyDown,
} from "../../lib/a11y";
import { getHostname as getDomain, sanitizeHttpUrl } from "../../lib/url";
import { useModalHistoryClose } from "../../hooks/useModalHistoryClose";

export interface ImageViewerItem {
  title: string;
  imageUrl: string;
  thumbnailUrl?: string;
  source: string;
  link: string;
  imageWidth?: number;
  imageHeight?: number;
  domain?: string;
}

interface ImageViewerProps {
  images: ImageViewerItem[];
  selectedIndex: number;
  initialFlipState: Flip.FlipState | null;
  onSelectIndex: (nextIndex: number) => void;
  onCloseComplete: () => void;
  getFlipTargetEl: (index: number) => HTMLElement | null;
  getTriggerEl: (index: number) => HTMLElement | null;
}

export const ImageViewer: React.FC<ImageViewerProps> = ({
  images,
  selectedIndex,
  initialFlipState,
  onSelectIndex,
  onCloseComplete,
  getFlipTargetEl,
  getTriggerEl,
}) => {
  const { reducedMotion } = useMotionCapabilities();
  const dialogRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const flipStageRef = useRef<HTMLDivElement>(null);
  const swipeTrackRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const isClosingRef = useRef(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const selectedIndexRef = useRef(selectedIndex);
  selectedIndexRef.current = selectedIndex;

  const [erroredUrlMap, setErroredUrlMap] = useState<Record<string, boolean>>({});
  const swipeDirectionRef = useRef<1 | -1 | 0>(0);

  const pointerStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    startTime: number;
    lockedAxis: "x" | "y" | null;
    lastDx: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startTime: 0,
    lockedAxis: null,
    lastDx: 0,
  });

  const activeImage = images[selectedIndex];
  const canGoPrev = selectedIndex > 0;
  const canGoNext = selectedIndex < images.length - 1;

  const requestCloseRef = useRef<() => void>(() => {});
  const { consumeHistoryOnClose } = useModalHistoryClose({
    onBackClose: () => requestCloseRef.current(),
  });

  const finalizeClose = useCallback(() => {
    const restoreTarget =
      getTriggerEl(selectedIndexRef.current) || previousFocusRef.current;
    consumeHistoryOnClose();
    onCloseComplete();
    requestAnimationFrame(() => {
      safeRestoreFocus(restoreTarget);
    });
  }, [consumeHistoryOnClose, getTriggerEl, onCloseComplete]);

  const requestClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    const stageEl = flipStageRef.current;
    const backdropEl = backdropRef.current;
    const swipeEl = swipeTrackRef.current;

    if (swipeEl) {
      gsap.killTweensOf(swipeEl);
      gsap.set(swipeEl, { x: 0 });
    }

    const currentIdx = selectedIndexRef.current;
    const targetThumb = getFlipTargetEl(currentIdx);

    if (targetThumb && stageEl && !reducedMotion) {
      const preRect = targetThumb.getBoundingClientRect();
      const isOffscreen =
        preRect.top < 16 ||
        preRect.bottom > window.innerHeight - 16 ||
        preRect.left < 0 ||
        preRect.right > window.innerWidth;

      if (isOffscreen && typeof targetThumb.scrollIntoView === "function") {
        targetThumb.scrollIntoView({
          behavior: "auto",
          block: "nearest",
          inline: "nearest",
        });
      }

      const rect = targetThumb.getBoundingClientRect();
      const isTargetVisible =
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom > 0 &&
        rect.top < window.innerHeight &&
        rect.right > 0 &&
        rect.left < window.innerWidth;

      if (isTargetVisible) {
        gsap.killTweensOf(stageEl);
        if (backdropEl) {
          gsap.killTweensOf(backdropEl);
          gsap.to(backdropEl, {
            opacity: 0,
            duration: 0.3,
            ease: "power2.in",
          });
        }

        const fitTween = Flip.fit(stageEl, targetThumb, {
          scale: true,
          duration: 0.36,
          ease: MOTION_CONFIG.viewerEase,
          onComplete: finalizeClose,
        });

        if (!fitTween) {
          finalizeClose();
        }
        return;
      }
    }

    if (backdropEl && !reducedMotion) {
      gsap.killTweensOf(backdropEl);
      gsap.to(backdropEl, {
        opacity: 0,
        duration: MOTION_CONFIG.viewerCloseFallbackDuration,
        ease: "power2.in",
        onComplete: finalizeClose,
      });
      if (stageEl) {
        gsap.to(stageEl, {
          scale: 0.96,
          opacity: 0,
          duration: MOTION_CONFIG.viewerCloseFallbackDuration,
          ease: "power2.in",
        });
      }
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
      const nextIndex = selectedIndexRef.current + delta;
      if (nextIndex < 0 || nextIndex >= images.length) return;
      swipeDirectionRef.current = delta;
      onSelectIndex(nextIndex);
    },
    [images.length, onSelectIndex]
  );

  // Lock background scroll and capture/restore focus cleanly
  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const unlockScroll = lockBodyScroll();
    const stageEl = flipStageRef.current;
    const backdropEl = backdropRef.current;
    const trackEl = swipeTrackRef.current;

    const rafId = requestAnimationFrame(() => {
      closeButtonRef.current?.focus({ preventScroll: true });
    });

    return () => {
      cancelAnimationFrame(rafId);
      unlockScroll();
      if (stageEl) gsap.killTweensOf(stageEl);
      if (backdropEl) gsap.killTweensOf(backdropEl);
      if (trackEl) gsap.killTweensOf(trackEl);
    };
  }, []);

  // Keyboard navigation + focus trap
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        requestClose();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        navigateBy(-1);
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        navigateBy(1);
        return;
      }
      if (event.key === "Tab") {
        trapFocusKeyDown(event, dialogRef.current);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigateBy, requestClose]);

  // Initial Flip open animation (runs cleanly across React 18 StrictMode)
  useGSAP(
    () => {
      const stageEl = flipStageRef.current;
      const backdropEl = backdropRef.current;
      if (!stageEl || !backdropEl) return;

      if (reducedMotion) {
        gsap.set([backdropEl, stageEl], { opacity: 1, clearProps: "transform" });
        return;
      }

      gsap.from(backdropEl, {
        opacity: 0,
        duration: 0.28,
        ease: "power2.out",
        clearProps: "opacity",
      });

      if (initialFlipState) {
        try {
          const fitVars = Flip.fit(stageEl, initialFlipState, {
            scale: true,
            getVars: true,
          }) as Flip.FitReturnVars;

          if (
            fitVars &&
            Number.isFinite(fitVars.x) &&
            Number.isFinite(fitVars.y) &&
            Number.isFinite(fitVars.scaleX ?? 1) &&
            Number.isFinite(fitVars.scaleY ?? 1)
          ) {
            gsap.from(stageEl, {
              x: fitVars.x,
              y: fitVars.y,
              scaleX: fitVars.scaleX ?? 1,
              scaleY: fitVars.scaleY ?? 1,
              duration: MOTION_CONFIG.viewerDuration,
              ease: MOTION_CONFIG.viewerEase,
              clearProps: "transform",
            });
            return;
          }
        } catch {
          // Fall back to gentle scale+fade if source element state could not be matched
        }
      }

      gsap.from(stageEl, {
        scale: 0.94,
        opacity: 0,
        duration: 0.26,
        ease: MOTION_CONFIG.viewerSnapEase,
        clearProps: "transform,opacity",
      });
    },
    { scope: dialogRef, dependencies: [] }
  );

  // Subtle horizontal slide when stepping between images
  useGSAP(
    () => {
      const swipeEl = swipeTrackRef.current;
      if (!swipeEl) return;

      const dir = swipeDirectionRef.current;
      swipeDirectionRef.current = 0;

      if (dir === 0 || reducedMotion) {
        gsap.set(swipeEl, { x: 0, opacity: 1 });
        return;
      }

      gsap.fromTo(
        swipeEl,
        { x: dir * 48, opacity: 0.45 },
        {
          x: 0,
          opacity: 1,
          duration: 0.26,
          ease: MOTION_CONFIG.viewerSnapEase,
          clearProps: "transform",
        }
      );
    },
    { scope: dialogRef, dependencies: [selectedIndex, reducedMotion] }
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isClosingRef.current) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button, a")) return;

    pointerStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTime: performance.now(),
      lockedAxis: null,
      lastDx: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = pointerStateRef.current;
    if (!st.active || st.pointerId !== e.pointerId) return;

    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    st.lastDx = dx;

    if (!st.lockedAxis) {
      if (Math.hypot(dx, dy) < 10) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.15) {
        st.lockedAxis = "y";
        st.active = false;
        return;
      }
      st.lockedAxis = "x";
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable in synthetic tests
      }
    }

    if (st.lockedAxis === "x" && swipeTrackRef.current) {
      const atStartEdge = selectedIndex === 0 && dx > 0;
      const atEndEdge = selectedIndex === images.length - 1 && dx < 0;
      const dampedDx = atStartEdge || atEndEdge ? dx * 0.28 : dx;
      gsap.set(swipeTrackRef.current, { x: dampedDx });
    }
  };

  const resetSwipePosition = () => {
    if (!swipeTrackRef.current) return;
    if (reducedMotion) {
      gsap.set(swipeTrackRef.current, { x: 0 });
      return;
    }
    gsap.to(swipeTrackRef.current, {
      x: 0,
      duration: 0.24,
      ease: MOTION_CONFIG.viewerSnapEase,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = pointerStateRef.current;
    if (!st.active || st.pointerId !== e.pointerId) return;

    const wasHorizontalSwipe = st.lockedAxis === "x";
    const dx = e.clientX - st.startX;
    const elapsed = Math.max(1, performance.now() - st.startTime);
    const velocity = Math.abs(dx) / elapsed;

    st.active = false;
    st.lockedAxis = null;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore synthetic pointer release errors
    }

    if (!wasHorizontalSwipe) return;

    const wantsNext =
      dx <= -MOTION_CONFIG.swipeThresholdPx ||
      (dx < -22 && velocity >= MOTION_CONFIG.swipeVelocityThreshold);
    const wantsPrev =
      dx >= MOTION_CONFIG.swipeThresholdPx ||
      (dx > 22 && velocity >= MOTION_CONFIG.swipeVelocityThreshold);

    if (wantsNext && canGoNext) {
      navigateBy(1);
    } else if (wantsPrev && canGoPrev) {
      navigateBy(-1);
    } else {
      resetSwipePosition();
    }
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = pointerStateRef.current;
    if (!st.active || st.pointerId !== e.pointerId) return;
    st.active = false;
    st.lockedAxis = null;
    resetSwipePosition();
  };

  if (!activeImage) return null;

  const isErrored = !activeImage.imageUrl || !!erroredUrlMap[activeImage.imageUrl];
  const sourceLabel =
    activeImage.source || activeImage.domain || getDomain(activeImage.link);

  const viewerContent = (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={activeImage.title || "Image viewer"}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex flex-col justify-between p-3 sm:p-6 outline-none select-none"
    >
      {/* Backdrop with subtle theme-accent spotlight */}
      <div
        ref={backdropRef}
        onClick={requestClose}
        className="absolute inset-0 bg-neutral-950/95 backdrop-blur-xl"
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 50% 42%, rgb(var(--rgb-accent) / 0.14), transparent 62%)",
          }}
        />
      </div>

      {/* Top toolbar */}
      <div className="relative z-20 flex items-center justify-between gap-3 max-w-6xl w-full mx-auto">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/90 text-xs font-extrabold tracking-wide backdrop-blur-md">
            {selectedIndex + 1} / {images.length}
          </span>
          <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/80 text-xs font-semibold truncate max-w-[220px] backdrop-blur-md">
            {sourceLabel}
          </span>
          {!isErrored && activeImage.imageWidth && activeImage.imageHeight && (
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-white/75 text-[11px] font-mono font-bold backdrop-blur-md">
              {activeImage.imageWidth}×{activeImage.imageHeight}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <a
            href={sanitizeHttpUrl(activeImage.link)}
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-theme-accent hover:bg-theme-accent-hover text-white text-xs font-bold shadow-lg transition"
          >
            <span>Source</span>
            <FaExternalLinkAlt className="text-[10px]" />
          </a>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={requestClose}
            aria-label="Close image viewer"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center transition focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
          >
            <FaTimes className="text-sm" />
          </button>
        </div>
      </div>

      {/* Center Stage (Swipe + Flip target wrapper separated from swipe track) */}
      <div
        className="relative z-10 flex-1 min-h-0 flex items-center justify-center w-full max-w-6xl mx-auto my-3 touch-pan-y"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onClick={(e) => {
          if (e.target === e.currentTarget) requestClose();
        }}
      >
        {/* Previous Arrow */}
        <button
          type="button"
          onClick={() => navigateBy(-1)}
          disabled={!canGoPrev}
          aria-label="Previous image"
          className="hidden sm:flex absolute left-1 md:left-3 z-30 w-11 h-11 rounded-full bg-black/50 hover:bg-black/75 border border-white/20 text-white items-center justify-center backdrop-blur-md transition disabled:opacity-25 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
        >
          <FaChevronLeft className="text-sm" />
        </button>

        {/* Swipe Wrapper */}
        <div
          ref={swipeTrackRef}
          className="w-full h-full flex items-center justify-center px-1 sm:px-14 pointer-events-none"
        >
          {/* Flip Target Wrapper */}
          <div
            ref={flipStageRef}
            className="pointer-events-auto relative max-w-full max-h-full rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-neutral-950/90 flex items-center justify-center"
          >
            {isErrored ? (
              <div className="w-[min(86vw,440px)] py-12 px-6 flex flex-col items-center justify-center text-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-white/50">
                  <FaImage className="text-2xl" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-sm font-bold text-white/90 line-clamp-2">
                    {activeImage.title}
                  </p>
                  <p className="text-xs text-white/60">
                    Preview could not be loaded directly in the viewer.
                  </p>
                </div>
                <a
                  href={sanitizeHttpUrl(activeImage.link)}
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-theme-accent hover:bg-theme-accent-hover text-white text-xs font-bold transition"
                >
                  <span>Open Original Page</span>
                  <FaExternalLinkAlt className="text-[10px]" />
                </a>
              </div>
            ) : (
              <img
                src={activeImage.imageUrl}
                alt={activeImage.title}
                draggable={false}
                onError={() =>
                  setErroredUrlMap((prev) => ({
                    ...prev,
                    [activeImage.imageUrl]: true,
                  }))
                }
                className="block max-w-[92vw] sm:max-w-[78vw] max-h-[68vh] sm:max-h-[72vh] w-auto h-auto object-contain select-none"
              />
            )}
          </div>
        </div>

        {/* Next Arrow */}
        <button
          type="button"
          onClick={() => navigateBy(1)}
          disabled={!canGoNext}
          aria-label="Next image"
          className="hidden sm:flex absolute right-1 md:right-3 z-30 w-11 h-11 rounded-full bg-black/50 hover:bg-black/75 border border-white/20 text-white items-center justify-center backdrop-blur-md transition disabled:opacity-25 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent"
        >
          <FaChevronRight className="text-sm" />
        </button>
      </div>

      {/* Bottom metadata & mobile arrows */}
      <div className="relative z-20 max-w-3xl w-full mx-auto flex flex-col gap-2.5 bg-neutral-900/90 border border-white/10 backdrop-blur-md rounded-2xl px-4 py-3 text-white shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <h2 className="text-xs sm:text-sm font-bold text-white/95 line-clamp-2 leading-snug">
              {activeImage.title}
            </h2>
            <p className="text-[11px] text-white/70 truncate">
              {sourceLabel}
              {!isErrored &&
                activeImage.imageWidth &&
                activeImage.imageHeight &&
                ` · ${activeImage.imageWidth}×${activeImage.imageHeight}`}
            </p>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white/50 flex-shrink-0 pt-0.5">
            <span>← → Navigate</span>
            <span>·</span>
            <span>Esc Close</span>
          </div>

          <div className="flex sm:hidden items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => navigateBy(-1)}
              disabled={!canGoPrev}
              aria-label="Previous image"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center disabled:opacity-30"
            >
              <FaChevronLeft className="text-xs" />
            </button>
            <button
              type="button"
              onClick={() => navigateBy(1)}
              disabled={!canGoNext}
              aria-label="Next image"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center disabled:opacity-30"
            >
              <FaChevronRight className="text-xs" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(viewerContent, document.body);
};
