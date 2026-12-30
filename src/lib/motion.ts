import { useEffect, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(Flip, ScrollTrigger, useGSAP);

export { gsap, Flip, ScrollTrigger, useGSAP };

export const MOTION_CONFIG = {
  viewerDuration: 0.4,
  viewerCloseFallbackDuration: 0.2,
  viewerEase: "power3.inOut",
  viewerSnapEase: "power3.out",
  hoverDuration: 0.18,
  parallaxMinPx: 8,
  parallaxMaxPx: 14,
  cursorDepthPx: 8,
  swipeThresholdPx: 56,
  swipeVelocityThreshold: 0.45,
} as const;

export const MEDIA_QUERIES = {
  reducedMotion: "(prefers-reduced-motion: reduce)",
  finePointer: "(hover: hover) and (pointer: fine)",
  coarsePointer: "(pointer: coarse)",
  desktop: "(min-width: 1024px)",
  tablet: "(min-width: 640px)",
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(MEDIA_QUERIES.reducedMotion).matches;
}

export function isFinePointerDevice(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(MEDIA_QUERIES.finePointer).matches;
}

export function createMotionMatchMedia(): gsap.MatchMedia {
  return gsap.matchMedia();
}

export interface MotionCapabilities {
  reducedMotion: boolean;
  finePointer: boolean;
}

/**
 * Subscribe to OS reduced-motion and fine-pointer media queries so interactive
 * motion (parallax, hover previews, Flip durations) adapts live.
 */
export function useMotionCapabilities(): MotionCapabilities {
  const [caps, setCaps] = useState<MotionCapabilities>(() => ({
    reducedMotion: prefersReducedMotion(),
    finePointer: isFinePointerDevice(),
  }));

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const reducedMql = window.matchMedia(MEDIA_QUERIES.reducedMotion);
    const pointerMql = window.matchMedia(MEDIA_QUERIES.finePointer);

    const sync = () => {
      setCaps({
        reducedMotion: reducedMql.matches,
        finePointer: pointerMql.matches,
      });
    };

    sync();

    reducedMql.addEventListener("change", sync);
    pointerMql.addEventListener("change", sync);

    return () => {
      reducedMql.removeEventListener("change", sync);
      pointerMql.removeEventListener("change", sync);
    };
  }, []);

  return caps;
}
