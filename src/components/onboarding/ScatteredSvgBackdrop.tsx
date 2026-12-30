import React, { useRef, useState } from "react";
import {
  gsap,
  useGSAP,
  prefersReducedMotion,
  isFinePointerDevice,
} from "../../lib/motion";
import {
  ScatterSearchIconSvg,
  ScatterPhotoIconSvg,
  ScatterVideoIconSvg,
  ScatterNewsIconSvg,
  ScatterModesIconSvg,
  ScatterPaletteIconSvg,
} from "./svg/OnboardingSvgs";

interface ScatteredSvgBackdropProps {
  activeStep: number;
}

const SCATTER_ICONS = [
  {
    id: "icon-search",
    label: "Search",
    positionClass: "top-[14%] left-[4%] sm:left-[6%] -rotate-12",
    focusStep: 0,
    depth: 1.25,
    baseRotation: -12,
    Svg: ScatterSearchIconSvg,
  },
  {
    id: "icon-photos",
    label: "Photos",
    positionClass: "top-[47%] left-[2%] sm:left-[4%] rotate-6",
    focusStep: 0,
    depth: 0.9,
    baseRotation: 6,
    Svg: ScatterPhotoIconSvg,
  },
  {
    id: "icon-modes",
    label: "Search Types",
    positionClass: "bottom-[13%] left-[5%] sm:left-[8%] -rotate-6",
    focusStep: 2,
    depth: 1.1,
    baseRotation: -6,
    Svg: ScatterModesIconSvg,
  },
  {
    id: "icon-videos",
    label: "Videos",
    positionClass: "top-[16%] right-[4%] sm:right-[6%] rotate-12",
    focusStep: 1,
    depth: 1.2,
    baseRotation: 12,
    Svg: ScatterVideoIconSvg,
  },
  {
    id: "icon-news",
    label: "News",
    positionClass: "top-[48%] right-[2%] sm:right-[4%] -rotate-6",
    focusStep: 0,
    depth: 0.95,
    baseRotation: -6,
    Svg: ScatterNewsIconSvg,
  },
  {
    id: "icon-palette",
    label: "Themes",
    positionClass: "bottom-[14%] right-[5%] sm:right-[8%] rotate-6",
    focusStep: 2,
    depth: 1.15,
    baseRotation: 6,
    Svg: ScatterPaletteIconSvg,
  },
];

export const ScatteredSvgBackdrop: React.FC<ScatteredSvgBackdropProps> = ({ activeStep }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const root = containerRef.current;
      if (!root) return;

      const nodes = gsap.utils.toArray<HTMLElement>("[data-scatter-icon]", root);
      nodes.forEach((node, i) => {
        gsap.to(node, {
          y: i % 2 === 0 ? -12 : 12,
          x: i % 3 === 0 ? 7 : -7,
          rotation: i % 2 === 0 ? "+=5" : "-=5",
          duration: 3.1 + i * 0.4,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      });

      if (!isFinePointerDevice()) return;
      const setters = nodes.map((node) => ({
        depth: Number(node.dataset.floatDepth || 1),
        x: gsap.quickTo(node, "xPercent", { duration: 0.65, ease: "power3.out" }),
        y: gsap.quickTo(node, "yPercent", { duration: 0.65, ease: "power3.out" }),
      }));

      const onMove = (e: PointerEvent) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 14;
        const ny = (e.clientY / window.innerHeight - 0.5) * 14;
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

  const handleIconHover = (el: HTMLElement, id: string | null, baseRotation: number) => {
    setHoveredId(id);
    if (prefersReducedMotion()) return;
    if (id) {
      gsap.to(el, {
        scale: 1.26,
        rotation: 0,
        duration: 0.35,
        ease: "back.out(2)",
      });
    } else {
      gsap.to(el, {
        scale: 1,
        rotation: baseRotation,
        duration: 0.4,
        ease: "power2.out",
      });
    }
  };

  return (
    <div ref={containerRef} className="fixed inset-0 pointer-events-none overflow-hidden z-[5] select-none">
      {/* Subtle architectural dot-grid canvas */}
      <div
        style={{
          backgroundImage: "radial-gradient(rgb(var(--rgb-text) / 0.11) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
        className="absolute inset-0 opacity-60"
      />

      {SCATTER_ICONS.map((item) => {
        const IconSvg = item.Svg;
        const emphasized = item.focusStep === activeStep;
        const isHovered = hoveredId === item.id;
        return (
          <div
            key={item.id}
            data-scatter-icon
            data-float-depth={item.depth}
            onMouseEnter={(e) => handleIconHover(e.currentTarget, item.id, item.baseRotation)}
            onMouseLeave={(e) => handleIconHover(e.currentTarget, null, item.baseRotation)}
            className={`pointer-events-auto cursor-pointer absolute ${item.positionClass} hidden sm:flex flex-col items-center gap-1 transition-opacity duration-300 ${
              isHovered
                ? "opacity-100 drop-shadow-[0_10px_22px_rgba(var(--rgb-accent),0.35)]"
                : emphasized
                ? "opacity-85 hover:opacity-100"
                : "opacity-45 hover:opacity-95"
            }`}
          >
            <IconSvg className="w-12 h-12 md:w-16 md:h-16 lg:w-20 lg:h-20" />
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full bg-theme-card/90 border border-theme-border/40 text-theme-text shadow-xs transition-all duration-200 ${
                isHovered ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1 pointer-events-none"
              }`}
            >
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};
