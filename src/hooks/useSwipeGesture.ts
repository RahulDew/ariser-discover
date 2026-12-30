import React, { useCallback, useRef } from "react";
import { gsap, MOTION_CONFIG } from "../lib/motion";

export type SwipeAxis = "horizontal" | "vertical";

interface UseSwipeGestureOptions {
  axis: SwipeAxis;
  canPrev: boolean;
  canNext: boolean;
  disabled?: boolean;
  reducedMotion?: boolean;
  onPrev: () => void;
  onNext: () => void;
}

const INTERACTIVE_CONTROL_SELECTOR =
  "[data-no-drag='true'], button, a, input, select, textarea, [role='slider']";

/**
 * Pointer-capture swipe hook supporting horizontal (landscape) and vertical
 * (portrait) drag navigation with distance + velocity snapping.
 */
export function useSwipeGesture(
  trackRef: React.RefObject<HTMLElement | null>,
  {
    axis,
    canPrev,
    canNext,
    disabled = false,
    reducedMotion = false,
    onPrev,
    onNext,
  }: UseSwipeGestureOptions
) {
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startTime: 0,
    locked: false,
  });

  const resetPosition = useCallback(
    (animate = true) => {
      const el = trackRef.current;
      if (!el) return;
      if (!animate || reducedMotion) {
        gsap.set(el, { x: 0, y: 0 });
        return;
      }
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.24,
        ease: MOTION_CONFIG.viewerSnapEase,
      });
    },
    [reducedMotion, trackRef]
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (disabled) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if ((e.target as HTMLElement).closest(INTERACTIVE_CONTROL_SELECTOR)) return;

      dragRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startTime: performance.now(),
        locked: false,
      };
    },
    [disabled]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const st = dragRef.current;
      if (!st.active || st.pointerId !== e.pointerId) return;

      const dx = e.clientX - st.startX;
      const dy = e.clientY - st.startY;
      const primary = axis === "vertical" ? dy : dx;
      const cross = axis === "vertical" ? dx : dy;

      if (!st.locked) {
        if (Math.hypot(dx, dy) < 10) return;
        if (Math.abs(cross) > Math.abs(primary) * 1.15) {
          st.active = false;
          return;
        }
        st.locked = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if synthetic environment lacks pointer capture
        }
      }

      const el = trackRef.current;
      if (!el) return;

      const atStartEdge = !canPrev && primary > 0;
      const atEndEdge = !canNext && primary < 0;
      const offset = atStartEdge || atEndEdge ? primary * 0.28 : primary;
      gsap.set(el, axis === "vertical" ? { x: 0, y: offset } : { x: offset, y: 0 });
    },
    [axis, canNext, canPrev, trackRef]
  );

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLElement>, cancelled: boolean) => {
      const st = dragRef.current;
      if (!st.active || st.pointerId !== e.pointerId) return;

      const wasLocked = st.locked;
      const primary =
        axis === "vertical" ? e.clientY - st.startY : e.clientX - st.startX;
      const elapsed = Math.max(1, performance.now() - st.startTime);
      const velocity = Math.abs(primary) / elapsed;

      st.active = false;
      st.locked = false;

      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore synthetic release errors
      }

      if (cancelled || !wasLocked) return;

      const threshold = MOTION_CONFIG.swipeThresholdPx;
      const velThreshold = MOTION_CONFIG.swipeVelocityThreshold;
      const wantsNext =
        primary <= -threshold || (primary < -22 && velocity >= velThreshold);
      const wantsPrev =
        primary >= threshold || (primary > 22 && velocity >= velThreshold);

      if (wantsNext && canNext) {
        gsap.set(trackRef.current, { x: 0, y: 0 });
        onNext();
      } else if (wantsPrev && canPrev) {
        gsap.set(trackRef.current, { x: 0, y: 0 });
        onPrev();
      } else {
        resetPosition(true);
      }
    },
    [axis, canNext, canPrev, onNext, onPrev, resetPosition, trackRef]
  );

  return {
    touchActionClass: axis === "vertical" ? "touch-pan-x" : "touch-pan-y",
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (e: React.PointerEvent<HTMLElement>) => finishDrag(e, false),
      onPointerCancel: (e: React.PointerEvent<HTMLElement>) => finishDrag(e, true),
    },
    resetPosition,
  };
}
