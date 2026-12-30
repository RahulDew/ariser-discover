import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaArrowRight } from "react-icons/fa";
import { gsap, useGSAP, prefersReducedMotion } from "../../lib/motion";
import { SearchSkeletonSvg, SKELETON_ZONES } from "./svg/SearchSkeletonSvg";

interface WelcomeStepProps {
  onNext: () => void;
}

export default function WelcomeStep({ onNext }: WelcomeStepProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const leaveTimerRef = useRef<number | null>(null);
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
      if (prefersReducedMotion()) return;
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
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className="space-y-5">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h1
          data-gsap="welcome-hero"
          className="text-3xl sm:text-5xl font-bold font-serif-lumen text-theme-text leading-tight tracking-tight"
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

      <div data-gsap="welcome-hero" className="flex justify-center pt-1">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2.5 px-8 py-3 rounded-full bg-theme-accent hover:bg-theme-accent-hover text-white text-sm font-bold shadow-lg shadow-theme-accent/25 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 cursor-pointer"
        >
          <span>See How Search Works</span>
          <FaArrowRight className="text-xs" />
        </button>
      </div>
    </div>
  );
}
