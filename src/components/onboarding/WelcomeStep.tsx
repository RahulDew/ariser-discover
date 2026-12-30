import React, { useRef } from "react";
import { FaArrowRight, FaCompass, FaImage, FaPalette, FaTerminal } from "react-icons/fa";
import { gsap, useGSAP, prefersReducedMotion } from "../../lib/motion";

interface WelcomeStepProps {
  onNext: () => void;
}

const HIGHLIGHTS = [
  {
    icon: FaCompass,
    title: "Calm Answer Canvas",
    detail: "Structured highlights, Knowledge Graph facts, and authentic site favicons without noisy clutter.",
  },
  {
    icon: FaImage,
    title: "Immersive Media Grids",
    detail: "Full-bleed photography, instant HD video previews, and clean overlays that fade on hover.",
  },
  {
    icon: FaTerminal,
    title: "Floating Command Bar",
    detail: "Press / anytime to jump straight into the bottom floating dock — always within thumb reach.",
  },
  {
    icon: FaPalette,
    title: "8 Curated Palettes",
    detail: "Light and Dark surface harmony with editorial fonts and atomic cross-fade transitions.",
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
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.48, stagger: 0.08, clearProps: "transform" },
      ).fromTo(
        "[data-gsap='welcome-card']",
        { y: 14, opacity: 0, scale: 0.98 },
        { y: 0, opacity: 1, scale: 1, duration: 0.4, stagger: 0.06, clearProps: "transform" },
        "-=0.22",
      );
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className="space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-3.5">
        <div
          data-gsap="welcome-hero"
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-theme-accent/10 border border-theme-accent/25 text-theme-accent text-[11px] font-bold uppercase tracking-widest"
        >
          <span>Step 1 of 3</span>
          <span className="opacity-40">&bull;</span>
          <span>Welcome</span>
        </div>

        <h1
          data-gsap="welcome-hero"
          className="text-3xl sm:text-5xl font-bold font-serif-lumen text-theme-text leading-tight tracking-tight"
        >
          Discover the web, <span className="italic text-theme-accent">softly curated.</span>
        </h1>

        <p data-gsap="welcome-hero" className="text-sm sm:text-base text-theme-muted leading-relaxed">
          Ariser Discover strips away noisy ad clutter and gives every query editorial clarity across web highlights,
          live visual grids, news, and shopping.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              data-gsap="welcome-card"
              className="p-4 sm:p-5 rounded-3xl bg-theme-card/55 border border-theme-border/35 hover:border-theme-accent/35 transition-colors flex items-start gap-3.5"
            >
              <div className="w-9 h-9 rounded-2xl bg-theme-accent/12 border border-theme-accent/20 text-theme-accent flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="text-sm" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-theme-text mb-1">{item.title}</h2>
                <p className="text-xs text-theme-muted leading-relaxed">{item.detail}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div data-gsap="welcome-hero" className="flex justify-center pt-1">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-theme-accent hover:bg-theme-accent-hover text-white text-sm font-bold shadow-lg shadow-theme-accent/20 transition transform hover:-translate-y-0.5 cursor-pointer"
        >
          <span>See How Search Works</span>
          <FaArrowRight className="text-xs" />
        </button>
      </div>
    </div>
  );
}
