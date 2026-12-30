import React, { useRef } from "react";
import { FaArrowRight } from "react-icons/fa";
import { gsap, useGSAP, prefersReducedMotion } from "../../lib/motion";

interface WelcomeStepProps {
  onNext: () => void;
}

const EDITORIAL_PILLARS = [
  {
    code: "01",
    title: "Answer Calmly",
    detail: "Structured highlights, Knowledge Graph facts, and real favicons without ad noise.",
  },
  {
    code: "02",
    title: "Browse Visually",
    detail: "Full-bleed photos and instant video previews whose overlays clear on hover.",
  },
  {
    code: "03",
    title: "Make It Yours",
    detail: "Eight Light and Dark palettes anchored around a floating bottom search bar.",
  },
];

export default function WelcomeStep({ onNext }: WelcomeStepProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        "[data-gsap='welcome-hero']",
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.48, stagger: 0.08, clearProps: "transform" },
      ).fromTo(
        "[data-gsap='welcome-pillar']",
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.42, stagger: 0.08, clearProps: "transform" },
        "-=0.22",
      );
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className="space-y-9 sm:space-y-11 py-2">
      <div className="text-center max-w-xl mx-auto space-y-3.5">
        <h1
          data-gsap="welcome-hero"
          className="text-4xl sm:text-5xl md:text-6xl font-bold font-serif-lumen text-theme-text leading-[1.08] tracking-tight"
        >
          Discover the web, <span className="italic text-theme-accent">softly curated.</span>
        </h1>

        <p data-gsap="welcome-hero" className="text-sm sm:text-base text-theme-muted max-w-md mx-auto leading-relaxed">
          Editorial clarity across Search, Photos, Videos, and News — designed to stay uncluttered.
        </p>
      </div>

      <div
        data-gsap="welcome-hero"
        className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 pt-6 border-t border-theme-border/35 text-left"
      >
        {EDITORIAL_PILLARS.map((pillar) => (
          <div key={pillar.code} data-gsap="welcome-pillar" className="space-y-1.5">
            <div className="text-[11px] font-extrabold tracking-widest text-theme-accent uppercase">
              {pillar.code}
            </div>
            <h2 className="text-base sm:text-lg font-bold font-serif-lumen text-theme-text">
              {pillar.title}
            </h2>
            <p className="text-xs sm:text-sm text-theme-muted leading-relaxed">{pillar.detail}</p>
          </div>
        ))}
      </div>

      <div data-gsap="welcome-hero" className="flex justify-center">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-theme-accent hover:bg-theme-accent-hover text-white text-sm font-bold shadow-lg shadow-theme-accent/25 transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
        >
          <span>See How Search Works</span>
          <FaArrowRight className="text-xs" />
        </button>
      </div>
    </div>
  );
}
