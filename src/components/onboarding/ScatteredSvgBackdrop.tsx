import React, { useRef } from "react";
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
    positionClass: "top-[14%] left-[4%] sm:left-[6%]",
    tiltClass: "-rotate-12",
    focusStep: 0,
    depth: 1.25,
    Svg: ScatterSearchIconSvg,
  },
  {
    id: "icon-photos",
    label: "Photos",
    positionClass: "top-[47%] left-[2%] sm:left-[4%]",
    tiltClass: "rotate-6",
    focusStep: 0,
    depth: 0.9,
    Svg: ScatterPhotoIconSvg,
  },
  {
    id: "icon-modes",
    label: "Search Types",
    positionClass: "bottom-[13%] left-[5%] sm:left-[8%]",
    tiltClass: "-rotate-6",
    focusStep: 2,
    depth: 1.1,
    Svg: ScatterModesIconSvg,
  },
  {
    id: "icon-videos",
    label: "Videos",
    positionClass: "top-[16%] right-[4%] sm:right-[6%]",
    tiltClass: "rotate-12",
    focusStep: 1,
    depth: 1.2,
    Svg: ScatterVideoIconSvg,
  },
  {
    id: "icon-news",
    label: "News",
    positionClass: "top-[48%] right-[2%] sm:right-[4%]",
    tiltClass: "-rotate-6",
    focusStep: 0,
    depth: 0.95,
    Svg: ScatterNewsIconSvg,
  },
  {
    id: "icon-palette",
    label: "Themes",
    positionClass: "bottom-[14%] right-[5%] sm:right-[8%]",
    tiltClass: "rotate-6",
    focusStep: 2,
    depth: 1.15,
    Svg: ScatterPaletteIconSvg,
  },
];

export const ScatteredSvgBackdrop: React.FC<ScatteredSvgBackdropProps> = ({ activeStep }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const root = containerRef.current;
      if (!root) return;

      // Dedicated float layer: only gentle vertical sine drift (no rotation/scale collision)
      const floatLayers = gsap.utils.toArray<HTMLElement>("[data-float-layer]", root);
      floatLayers.forEach((layer, i) => {
        gsap.to(layer, {
          y: i % 2 === 0 ? -9 : 9,
          duration: 3.4 + i * 0.45,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      });

      if (!isFinePointerDevice()) return;
      // Separate parallax layer: subtle desktop pointer tracking in px
      const parallaxLayers = gsap.utils.toArray<HTMLElement>("[data-parallax-layer]", root);
      const setters = parallaxLayers.map((layer) => ({
        depth: Number(layer.dataset.floatDepth || 1),
        x: gsap.quickTo(layer, "x", { duration: 0.75, ease: "power3.out" }),
        y: gsap.quickTo(layer, "y", { duration: 0.75, ease: "power3.out" }),
      }));

      const onMove = (e: PointerEvent) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 18;
        const ny = (e.clientY / window.innerHeight - 0.5) * 18;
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
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-[5] select-none"
    >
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
        return (
          <div
            key={item.id}
            data-scatter-icon
            className={`group pointer-events-auto absolute ${item.positionClass} hidden sm:flex flex-col items-center p-2`}
          >
            <div data-parallax-layer data-float-depth={item.depth} className="pointer-events-none will-change-transform">
              <div data-float-layer className="pointer-events-none will-change-transform flex flex-col items-center gap-1.5">
                <div
                  className={`transform-gpu transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${item.tiltClass} group-hover:scale-[1.2] group-hover:rotate-0 ${
                    emphasized ? "opacity-85 group-hover:opacity-100" : "opacity-50 group-hover:opacity-100"
                  }`}
                >
                  <IconSvg className="w-12 h-12 md:w-16 md:h-16 lg:w-20 lg:h-20" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-theme-card/90 border border-theme-border/40 text-theme-text shadow-xs opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-[opacity,transform] duration-200 ease-out whitespace-nowrap">
                  {item.label}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
