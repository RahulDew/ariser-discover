import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaArrowRight } from "react-icons/fa";
import { gsap, useGSAP, useMotionCapabilities } from "../../lib/motion";
import { SearchSkeletonSvg, SKELETON_ZONES } from "./svg/SearchSkeletonSvg";

const CTA_BEACON_CYCLE_SEC = 3.2;
const CTA_BEACON_DELAY_SEC = 0.75;

interface WelcomeStepProps {
  onNext: () => void;
}

export default function WelcomeStep({ onNext }: WelcomeStepProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const leaveTimerRef = useRef<number | null>(null);
  const { reducedMotion } = useMotionCapabilities();
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);
  const activeInfo = hoveredZone ? SKELETON_ZONES[hoveredZone] : null;

  useEffect(() => {
    return () => {
      if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current);
    };
  }, []);

  const handleZoneEnter = (zone: string) => {
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    setHoveredZone(zone);
  };

  const handleZoneLeave = () => {
    if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current);
    leaveTimerRef.current = window.setTimeout(() => {
      setHoveredZone(null);
      leaveTimerRef.current = null;
    }, 60);
  };

  useGSAP(
    () => {
      if (reducedMotion) return;
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        "[data-gsap='welcome-hero']",
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.62, stagger: 0.08, clearProps: "transform,opacity" },
      ).fromTo(
        "[data-skel]",
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.52, stagger: 0.055, clearProps: "transform,opacity" },
        "-=0.4",
      );

      gsap.fromTo(
        "[data-gsap='cta-halo']",
        { scale: 1, opacity: 0.58 },
        {
          scale: 1.18,
          opacity: 0,
          duration: 1.45,
          delay: CTA_BEACON_DELAY_SEC,
          ease: "power2.out",
          repeat: -1,
          repeatDelay: CTA_BEACON_CYCLE_SEC - 1.45,
          immediateRender: false,
        },
      );
      gsap.fromTo(
        "[data-gsap='cta-shimmer']",
        { xPercent: -140, opacity: 1 },
        {
          xPercent: 460,
          opacity: 1,
          duration: 1.0,
          delay: CTA_BEACON_DELAY_SEC,
          ease: "power2.inOut",
          repeat: -1,
          repeatDelay: CTA_BEACON_CYCLE_SEC - 1.0,
          immediateRender: false,
        },
      );
      gsap
        .timeline({ repeat: -1, repeatDelay: CTA_BEACON_CYCLE_SEC - 0.6, delay: CTA_BEACON_DELAY_SEC + 0.25 })
        .to("[data-gsap='cta-arrow']", { x: 4, duration: 0.28, ease: "sine.out" })
        .to("[data-gsap='cta-arrow']", { x: 0, duration: 0.32, ease: "sine.inOut" });
    },
    { scope: containerRef, dependencies: [reducedMotion], revertOnUpdate: true },
  );

  return (
    <div ref={containerRef} className="space-y-5">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h1
          data-gsap="welcome-hero"
          className="text-3xl sm:text-5xl font-bold font-editorial text-theme-text leading-tight tracking-tight"
        >
          Discover the web, <span className="italic text-theme-accent">softly curated.</span>
        </h1>

        <div
          data-gsap="welcome-hero"
          className="min-h-[2.75rem] sm:min-h-[3rem] flex items-center justify-center"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={hoveredZone ?? "default"}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="text-xs sm:text-sm text-theme-muted max-w-md mx-auto leading-relaxed"
            >
              {activeInfo ? (
                <>
                  <span className="font-bold text-theme-accent">{activeInfo.label}:</span> {activeInfo.detail}
                </>
              ) : (
                "Hover or tap any section of the workspace blueprint below to explore how every page fits together."
              )}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      <div data-gsap="welcome-hero" className="w-full max-w-[560px] lg:max-w-[640px] mx-auto">
        <SearchSkeletonSvg
          activeZone={hoveredZone}
          onZoneEnter={handleZoneEnter}
          onZoneLeave={handleZoneLeave}
        />
      </div>

      <div data-gsap="welcome-hero" className="flex justify-center pt-1.5">
        <div className="relative inline-flex items-center justify-center group">
          <span
            aria-hidden="true"
            data-gsap="cta-halo"
            className="opacity-0 absolute inset-0 rounded-full ring-2 ring-theme-accent/60 bg-theme-accent/25 pointer-events-none"
          />
          <button
            type="button"
            onClick={onNext}
            className="relative overflow-hidden inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-theme-accent hover:bg-theme-accent-hover text-white text-sm font-bold shadow-[0_12px_30px_-6px_rgb(var(--rgb-accent)/0.55)] hover:shadow-[0_16px_36px_-6px_rgb(var(--rgb-accent)/0.72)] ring-1 ring-white/25 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
          >
            <span
              aria-hidden="true"
              data-gsap="cta-shimmer"
              className="opacity-0 pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent"
            />
            <span className="relative z-10">See how search works</span>
            <span aria-hidden="true" data-gsap="cta-arrow" className="relative z-10 inline-flex">
              <span className="inline-flex transition-transform duration-300 group-hover:translate-x-1">
                <FaArrowRight className="text-xs" />
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
