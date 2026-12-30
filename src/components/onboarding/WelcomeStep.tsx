import React, { useRef, useState } from "react";
import { FaArrowRight } from "react-icons/fa";
import { gsap, useGSAP, prefersReducedMotion } from "../../lib/motion";
import { SearchSkeletonSvg, SKELETON_ZONES } from "./svg/SearchSkeletonSvg";

interface WelcomeStepProps {
  onNext: () => void;
}

export default function WelcomeStep({ onNext }: WelcomeStepProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);
  const activeInfo = hoveredZone ? SKELETON_ZONES[hoveredZone] : null;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        "[data-gsap='welcome-hero']",
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, stagger: 0.07, clearProps: "transform" },
      ).fromTo(
        "[data-skel]",
        { y: 8, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.06, clearProps: "transform" },
        "-=0.2",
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

        <p data-gsap="welcome-hero" className="text-xs sm:text-sm text-theme-muted max-w-md mx-auto leading-relaxed min-h-[2.5rem] sm:min-h-[2.75rem]">
          {activeInfo ? (
            <>
              <span className="font-bold text-theme-accent">{activeInfo.label}:</span> {activeInfo.detail}
            </>
          ) : (
            "Hover any section of the workspace blueprint below to explore how every page fits together."
          )}
        </p>
      </div>

      <div data-gsap="welcome-hero" className="w-full max-w-[560px] lg:max-w-[640px] mx-auto">
        <SearchSkeletonSvg activeZone={hoveredZone} onZoneHover={setHoveredZone} />
      </div>

      <div data-gsap="welcome-hero" className="flex justify-center pt-1">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2.5 px-8 py-3 rounded-full bg-theme-accent hover:bg-theme-accent-hover text-white text-sm font-bold shadow-lg shadow-theme-accent/25 transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
        >
          <span>See How Search Works</span>
          <FaArrowRight className="text-xs" />
        </button>
      </div>
    </div>
  );
}
