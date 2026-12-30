import React, { useRef, useState } from "react";
import { FaArrowRight } from "react-icons/fa";
import { gsap, useGSAP, prefersReducedMotion } from "../../lib/motion";
import {
  SearchArtworkSvg,
  PhotosArtworkSvg,
  VideosArtworkSvg,
  NewsArtworkSvg,
  SearchTypesArtworkSvg,
} from "./svg/OnboardingSvgs";

interface WelcomeStepProps {
  onNext: () => void;
}

const EXPERIENCE_MODES = [
  {
    id: "search",
    label: "Search",
    eyebrow: "Structured Web Results",
    title: "Calm highlights, facts, and real favicons.",
    detail:
      "Every query highlights direct answers, Knowledge Graph attributes, and clickable site favicons without noisy ad banners.",
    badge: "Press / anytime",
    Svg: SearchArtworkSvg,
  },
  {
    id: "photos",
    label: "Photos",
    eyebrow: "Bento Image Grids",
    title: "Full-bleed galleries that breathe on hover.",
    detail:
      "Adaptive Bento masonry crops images cleanly, keeps titles inside dark bottom scrims, and clears overlays the moment you inspect.",
    badge: "4K Bento + Flip Viewer",
    Svg: PhotosArtworkSvg,
  },
  {
    id: "videos",
    label: "Videos",
    eyebrow: "Instant HD Previews",
    title: "Hover to preview playback without leaving the grid.",
    detail:
      "Inline HTML5 video previews play muted right inside each tile, fading duration pills out while you watch.",
    badge: "HD Scrub & Audio Controls",
    Svg: VideosArtworkSvg,
  },
  {
    id: "news",
    label: "News",
    eyebrow: "Editorial Press Feed",
    title: "Sharp press stories sized for honest thumbnails.",
    detail:
      "High-res hero coverage shines edge-to-edge while micro press thumbnails frame cleanly alongside publishers.",
    badge: "Crisp Typography",
    Svg: NewsArtworkSvg,
  },
  {
    id: "types",
    label: "Search Types",
    eyebrow: "All-in-One Workspace",
    title: "Switch seamlessly between Maps, Shopping, Scholar, and Scrape.",
    detail:
      "Move across dedicated tools using a floating bottom command bar anchored effortlessly within thumb reach.",
    badge: "Bottom Command Dock",
    Svg: SearchTypesArtworkSvg,
  },
];

export default function WelcomeStep({ onNext }: WelcomeStepProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const showcaseRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState("search");

  const activeMode = EXPERIENCE_MODES.find((m) => m.id === selectedId) || EXPERIENCE_MODES[0];
  const ActiveSvg = activeMode.Svg;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        "[data-gsap='welcome-hero']",
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, stagger: 0.07, clearProps: "transform" },
      ).fromTo(
        "[data-gsap='welcome-stage']",
        { y: 14, opacity: 0, scale: 0.98 },
        { y: 0, opacity: 1, scale: 1, duration: 0.45, clearProps: "transform" },
        "-=0.22",
      );
    },
    { scope: containerRef },
  );

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        showcaseRef.current,
        { opacity: 0.55, y: 6 },
        { opacity: 1, y: 0, duration: 0.28, ease: "power2.out", clearProps: "transform" },
      );
    },
    { dependencies: [selectedId], scope: showcaseRef },
  );

  return (
    <div ref={containerRef} className="space-y-6">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div
          data-gsap="welcome-hero"
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-theme-accent/10 border border-theme-accent/25 text-theme-accent text-[11px] font-bold uppercase tracking-widest"
        >
          <span>Step 1 of 3</span>
          <span className="opacity-40">&bull;</span>
          <span>Overview</span>
        </div>

        <h1
          data-gsap="welcome-hero"
          className="text-3xl sm:text-5xl font-bold font-serif-lumen text-theme-text leading-tight tracking-tight"
        >
          Discover the web, <span className="italic text-theme-accent">softly curated.</span>
        </h1>

        <p data-gsap="welcome-hero" className="text-sm sm:text-base text-theme-muted leading-relaxed">
          Editorial clarity across Search, Photos, Videos, News, and dedicated workspace modes — free from ad clutter.
        </p>
      </div>

      <div
        data-gsap="welcome-stage"
        className="rounded-3xl border border-theme-border/45 bg-theme-card/60 backdrop-blur-xl p-4 sm:p-6 shadow-[0_18px_48px_-14px_rgba(0,0,0,0.28)] space-y-4"
      >
        <div className="flex flex-wrap items-center justify-center gap-1.5" role="tablist" aria-label="Ariser Discover search modes">
          {EXPERIENCE_MODES.map((item) => {
            const active = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(item.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-theme-accent text-white shadow-sm"
                    : "bg-theme-bg/60 border border-theme-border/35 text-theme-muted hover:text-theme-text hover:border-theme-accent/40"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div
          ref={showcaseRef}
          className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 items-center rounded-2xl border border-theme-border/35 bg-theme-bg/70 p-4 sm:p-5"
        >
          <div className="md:col-span-5 aspect-[220/156] w-full rounded-2xl bg-theme-card/55 border border-theme-border/35 p-3 flex items-center justify-center overflow-hidden">
            <ActiveSvg className="w-full h-full" />
          </div>

          <div className="md:col-span-7 space-y-2.5 text-left">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-theme-accent">
                {activeMode.eyebrow}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-theme-accent/12 border border-theme-accent/25 text-theme-accent text-[10px] font-bold">
                {activeMode.badge}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold font-serif-lumen text-theme-text leading-snug">
              {activeMode.title}
            </h2>
            <p className="text-xs sm:text-sm text-theme-muted leading-relaxed">{activeMode.detail}</p>
          </div>
        </div>
      </div>

      <div data-gsap="welcome-hero" className="flex justify-center pt-1">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-theme-accent hover:bg-theme-accent-hover text-white text-sm font-bold shadow-lg shadow-theme-accent/25 transition transform hover:-translate-y-0.5 cursor-pointer"
        >
          <span>See How Search Works</span>
          <FaArrowRight className="text-xs" />
        </button>
      </div>
    </div>
  );
}
