import React, { useRef } from "react";
import {
  gsap,
  useGSAP,
  prefersReducedMotion,
  isFinePointerDevice,
} from "../../lib/motion";
import {
  SearchArtworkSvg,
  PhotosArtworkSvg,
  VideosArtworkSvg,
  NewsArtworkSvg,
  SearchTypesArtworkSvg,
} from "./svg/OnboardingSvgs";

interface ScatteredSvgBackdropProps {
  activeStep: number;
}

const SCATTERED_CARDS = [
  {
    id: "scatter-search",
    tag: "Search",
    title: "Quick Answers",
    positionClass: "top-[13%] left-3 xl:left-7 -rotate-6",
    focusStep: 0,
    depth: 1.15,
    Svg: SearchArtworkSvg,
  },
  {
    id: "scatter-photos",
    tag: "Photos",
    title: "Bento Visuals",
    positionClass: "top-[44%] left-2 xl:left-5 rotate-3",
    focusStep: 1,
    depth: 0.85,
    Svg: PhotosArtworkSvg,
  },
  {
    id: "scatter-types",
    tag: "Search Types",
    title: "Web · Maps · Shop",
    positionClass: "bottom-[11%] left-4 xl:left-8 -rotate-3",
    focusStep: 2,
    depth: 1.0,
    Svg: SearchTypesArtworkSvg,
  },
  {
    id: "scatter-videos",
    tag: "Videos",
    title: "HD Previews",
    positionClass: "top-[14%] right-3 xl:right-7 rotate-6",
    focusStep: 1,
    depth: 1.1,
    Svg: VideosArtworkSvg,
  },
  {
    id: "scatter-news",
    tag: "News",
    title: "Live Gazette",
    positionClass: "top-[45%] right-2 xl:right-5 -rotate-3",
    focusStep: 0,
    depth: 0.9,
    Svg: NewsArtworkSvg,
  },
  {
    id: "scatter-dock",
    tag: "Modes",
    title: "8 Live Palettes",
    positionClass: "bottom-[12%] right-4 xl:right-8 rotate-3",
    focusStep: 2,
    depth: 1.05,
    Svg: SearchTypesArtworkSvg,
  },
];

export const ScatteredSvgBackdrop: React.FC<ScatteredSvgBackdropProps> = ({ activeStep }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const root = containerRef.current;
      if (!root) return;

      const cards = gsap.utils.toArray<HTMLElement>("[data-scatter-card]", root);
      cards.forEach((card, i) => {
        gsap.to(card, {
          y: i % 2 === 0 ? -10 : 10,
          x: i % 3 === 0 ? 6 : -6,
          rotation: i % 2 === 0 ? "+=1.8" : "-=1.8",
          duration: 3.4 + i * 0.45,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      });

      if (!isFinePointerDevice()) return;
      const setters = cards.map((card) => ({
        depth: Number(card.dataset.floatDepth || 1),
        x: gsap.quickTo(card, "xPercent", { duration: 0.7, ease: "power3.out" }),
        y: gsap.quickTo(card, "yPercent", { duration: 0.7, ease: "power3.out" }),
      }));

      const onMove = (e: PointerEvent) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 8;
        const ny = (e.clientY / window.innerHeight - 0.5) * 8;
        setters.forEach((s) => {
          s.x(nx * s.depth);
          s.y(ny * s.depth);
        });
      };

      window.addEventListener("pointermove", onMove, { passive: true });
      return () => window.removeEventListener("pointermove", onMove);
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className="fixed inset-0 pointer-events-none overflow-hidden z-[1] select-none">
      {/* Subtle architectural dot-grid inspired by editorial print spreads */}
      <div
        style={{
          backgroundImage:
            "radial-gradient(rgb(var(--rgb-text) / 0.11) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
        className="absolute inset-0 opacity-60"
      />

      {/* Orbital dashed SVG flight curves anchoring the side composition */}
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        className="hidden lg:block absolute inset-0 w-full h-full opacity-40"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M 110 180 C 260 280, 220 560, 120 740"
          stroke="rgb(var(--rgb-accent) / 0.35)"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />
        <path
          d="M 1330 190 C 1180 300, 1220 570, 1320 730"
          stroke="rgb(var(--rgb-accent) / 0.35)"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />
      </svg>

      {SCATTERED_CARDS.map((card) => {
        const CardSvg = card.Svg;
        const emphasized = card.focusStep === activeStep;
        return (
          <div
            key={card.id}
            data-scatter-card
            data-float-depth={card.depth}
            className={`hidden lg:flex flex-col gap-1.5 absolute ${card.positionClass} w-40 xl:w-48 p-2.5 rounded-2xl bg-theme-card/55 backdrop-blur-md border transition-opacity duration-500 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.28)] ${
              emphasized
                ? "border-theme-accent/45 opacity-95 scale-[1.03]"
                : "border-theme-border/40 opacity-55 xl:opacity-75"
            }`}
          >
            <div className="flex items-center justify-between px-1">
              <span className="text-[9px] font-extrabold uppercase tracking-wider text-theme-accent">
                {card.tag}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-theme-accent/70" />
            </div>
            <div className="h-24 xl:h-28 w-full rounded-xl bg-theme-bg/50 border border-theme-border/30 p-1.5 overflow-hidden">
              <CardSvg className="w-full h-full" />
            </div>
            <div className="text-[10px] font-semibold text-theme-muted px-1 truncate">{card.title}</div>
          </div>
        );
      })}
    </div>
  );
};
