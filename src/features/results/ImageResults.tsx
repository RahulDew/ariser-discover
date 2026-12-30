import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FaExternalLinkAlt, FaImage } from "react-icons/fa";
import { NoData } from "../../components/NoData";
import { SiteFavicon } from "../../components/SiteFavicon";
import {
  buildStableResultKeys,
  getImageBentoSpanClasses,
  getImageBentoVariant,
} from "../../lib/bento";
import {
  Flip,
  gsap,
  MEDIA_QUERIES,
  MOTION_CONFIG,
  ScrollTrigger,
  useGSAP,
  useMotionCapabilities,
} from "../../lib/motion";
import { ImageViewer, ImageViewerItem } from "./ImageViewer";

interface ImageResult extends ImageViewerItem {}

interface ImageResultsProps {
  data: { images?: ImageResult[] };
  cardVariants: any;
}

const getDomain = (url: string) => {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return url;
  }
};

/** Fallback shown when image fails to load */
const ImageFallback: React.FC<{ title: string }> = ({ title }) => (
  <div className="w-full h-full flex flex-col items-center justify-center bg-theme-card/60 gap-2 px-3">
    <FaImage className="text-2xl text-theme-text/20" />
    <p className="text-[10px] text-theme-text/40 font-medium text-center line-clamp-2 leading-snug">
      {title}
    </p>
  </div>
);

interface ImageTileProps {
  img: ImageResult;
  index: number;
  spanClasses: string;
  variants: any;
  finePointer: boolean;
  reducedMotion: boolean;
  onOpen: (index: number) => void;
  onImageLayoutReady: () => void;
  registerFlipTarget: (index: number, el: HTMLDivElement | null) => void;
  registerTriggerEl: (index: number, el: HTMLButtonElement | null) => void;
}

/** Single stationary Bento tile with layered Flip, ScrollTrigger parallax, and fine-pointer cursor depth */
const ImageTile: React.FC<ImageTileProps> = ({
  img,
  index,
  spanClasses,
  variants,
  finePointer,
  reducedMotion,
  onOpen,
  onImageLayoutReady,
  registerFlipTarget,
  registerTriggerEl,
}) => {
  const [errored, setErrored] = useState(false);
  const [useFallbackThumb, setUseFallbackThumb] = useState(false);
  const flipWrapperRef = useRef<HTMLDivElement>(null);
  const cursorLayerRef = useRef<HTMLDivElement>(null);
  const quickXRef = useRef<gsap.QuickToFunc | null>(null);
  const quickYRef = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    registerFlipTarget(index, flipWrapperRef.current);
    return () => registerFlipTarget(index, null);
  }, [index, registerFlipTarget]);

  useEffect(() => {
    const layer = cursorLayerRef.current;
    if (!layer || !finePointer || reducedMotion) {
      quickXRef.current = null;
      quickYRef.current = null;
      if (layer) gsap.set(layer, { x: 0, y: 0 });
      return;
    }

    quickXRef.current = gsap.quickTo(layer, "x", {
      duration: 0.35,
      ease: "power2.out",
    });
    quickYRef.current = gsap.quickTo(layer, "y", {
      duration: 0.35,
      ease: "power2.out",
    });

    return () => {
      gsap.killTweensOf(layer);
      quickXRef.current = null;
      quickYRef.current = null;
    };
  }, [finePointer, reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!finePointer || reducedMotion || e.pointerType !== "mouse") return;
    if (!quickXRef.current || !quickYRef.current) return;

    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    quickXRef.current(normX * MOTION_CONFIG.cursorDepthPx);
    quickYRef.current(normY * MOTION_CONFIG.cursorDepthPx);
  };

  const handlePointerLeave = () => {
    if (quickXRef.current && quickYRef.current) {
      quickXRef.current(0);
      quickYRef.current(0);
    }
  };

  const sourceLabel = img.source || img.domain || getDomain(img.link);
  const hasDimensions =
    !errored &&
    typeof img.imageWidth === "number" &&
    typeof img.imageHeight === "number" &&
    img.imageWidth > 0 &&
    img.imageHeight > 0;

  const isPortrait =
    typeof img.imageWidth === "number" &&
    typeof img.imageHeight === "number" &&
    img.imageHeight >= img.imageWidth;
  const activeSrc =
    useFallbackThumb && img.thumbnailUrl ? img.thumbnailUrl : img.imageUrl || img.thumbnailUrl || "";
  const canHideOverlayOnHover = !errored && Boolean(activeSrc);

  return (
    <motion.article
      variants={variants}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`group relative min-w-0 h-full rounded-2xl overflow-hidden bg-theme-card/40 ring-1 ring-inset ring-theme-border/25 shadow-xs hover:shadow-xl transition-shadow duration-200 ${spanClasses}`}
    >
      {/* Thumbnail trigger button spanning full tile height */}
      <button
        ref={(el) => registerTriggerEl(index, el)}
        type="button"
        onClick={() => onOpen(index)}
        aria-label={`Inspect image: ${img.title}`}
        className="relative block w-full h-full overflow-hidden bg-theme-card/20 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent focus-visible:ring-inset cursor-zoom-in"
      >
        {/* GSAP Flip wrapper (separate from outer Framer Motion cell & inner parallax) */}
        <div
          ref={flipWrapperRef}
          className="relative w-full h-full overflow-hidden"
        >
          {errored || !activeSrc ? (
            <ImageFallback title={img.title} />
          ) : (
            /* Overscanned ScrollTrigger parallax container */
            <div
              data-bento-parallax="true"
              className="absolute -inset-3.5 will-change-transform"
            >
              {/* Fine-pointer quickTo depth wrapper */}
              <div
                ref={cursorLayerRef}
                className="w-full h-full will-change-transform"
              >
                <img
                  src={activeSrc}
                  alt={img.title}
                  loading="lazy"
                  decoding="async"
                  onLoad={onImageLayoutReady}
                  onError={() => {
                    if (!useFallbackThumb && img.thumbnailUrl && img.thumbnailUrl !== activeSrc) {
                      setUseFallbackThumb(true);
                    } else {
                      setErrored(true);
                      onImageLayoutReady();
                    }
                  }}
                  className={`w-full h-full object-cover ${
                    isPortrait ? "object-[50%_20%]" : "object-center"
                  } transition-transform duration-[220ms] ease-out group-hover:scale-[1.03]`}
                />
              </div>
            </div>
          )}
        </div>
      </button>

      {/* Overlaid bottom dark gradient + info; hidden cleanly when inspecting on hover */}
      <div
        className={`absolute inset-x-0 bottom-0 z-10 pointer-events-none bg-gradient-to-t from-black/90 via-black/50 to-transparent pt-12 px-3 pb-2.5 flex items-end justify-between gap-2 transition-opacity duration-200 ${
          canHideOverlayOnHover
            ? "opacity-100 group-hover:opacity-0"
            : "opacity-100"
        }`}
      >
        <a
          href={img.link}
          rel="noopener noreferrer"
          title={`${img.title} (${sourceLabel})`}
          onClick={(e) => e.stopPropagation()}
          className={`min-w-0 flex-1 group/link block focus:outline-none focus-visible:underline ${
            canHideOverlayOnHover
              ? "pointer-events-auto group-hover:pointer-events-none"
              : "pointer-events-auto"
          }`}
        >
          <p className="text-[10px] font-semibold text-white/80 truncate flex items-center gap-1.5">
            <SiteFavicon urlOrDomain={img.link} size="sm" />
            <span className="truncate">{sourceLabel}</span>
          </p>
          <p className="text-[11px] font-semibold text-white truncate leading-snug">
            {img.title}
          </p>
        </a>
        {hasDimensions && (
          <span className="hidden sm:inline-block text-[9px] text-white/80 font-mono font-semibold bg-black/45 px-1.5 py-0.5 rounded flex-shrink-0">
            {img.imageWidth}×{img.imageHeight}
          </span>
        )}
        <a
          href={img.link}
          rel="noopener noreferrer"
          aria-label={`Open source page for ${img.title}`}
          onClick={(e) => e.stopPropagation()}
          className={`p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/15 transition flex-shrink-0 ${
            canHideOverlayOnHover
              ? "pointer-events-auto group-hover:pointer-events-none"
              : "pointer-events-auto"
          }`}
        >
          <FaExternalLinkAlt className="text-[9px]" />
        </a>
      </div>
    </motion.article>
  );
};

export const ImageResults: React.FC<ImageResultsProps> = ({
  data,
  cardVariants,
}) => {
  const imagesList = data?.images || [];
  const gridRef = useRef<HTMLDivElement>(null);
  const flipTargetsRef = useRef<Map<number, HTMLDivElement | null>>(new Map());
  const triggerElsRef = useRef<Map<number, HTMLButtonElement | null>>(new Map());
  const pendingFlipStateRef = useRef<Flip.FlipState | null>(null);
  const refreshTimerRef = useRef<number | null>(null);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const { reducedMotion, finePointer } = useMotionCapabilities();

  const stableKeys = useMemo(
    () =>
      buildStableResultKeys(
        imagesList,
        (img) => `${img.link || ""}|${img.imageUrl || ""}`
      ),
    [imagesList]
  );

  const resultsIdentity = stableKeys.join("::");

  // Reset local viewer state when results change
  useEffect(() => {
    setSelectedIndex(null);
    pendingFlipStateRef.current = null;
  }, [resultsIdentity]);

  const scheduleScrollRefresh = useCallback(() => {
    if (reducedMotion) return;
    if (refreshTimerRef.current !== null) {
      window.clearTimeout(refreshTimerRef.current);
    }
    refreshTimerRef.current = window.setTimeout(() => {
      ScrollTrigger.refresh();
      refreshTimerRef.current = null;
    }, 120);
  }, [reducedMotion]);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  // Scoped ScrollTrigger parallax inside stationary Bento cells
  useGSAP(
    () => {
      const container = gridRef.current;
      if (!container || imagesList.length === 0) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          reduceMotion: MEDIA_QUERIES.reducedMotion,
          normalMotion: "(prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const { reduceMotion } = context.conditions || {};
          const parallaxEls = gsap.utils.toArray<HTMLElement>(
            "[data-bento-parallax='true']",
            container
          );

          if (reduceMotion) {
            gsap.set(parallaxEls, { y: 0 });
            return;
          }

          parallaxEls.forEach((el, idx) => {
            const offset = idx % 2 === 0 ? MOTION_CONFIG.parallaxMaxPx : 10;
            gsap.fromTo(
              el,
              { y: -offset },
              {
                y: offset,
                ease: "none",
                scrollTrigger: {
                  trigger: el.parentElement || el,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.45,
                  invalidateOnRefresh: true,
                },
              }
            );
          });
        }
      );

      return () => mm.revert();
    },
    { scope: gridRef, dependencies: [resultsIdentity, reducedMotion] }
  );

  const registerFlipTarget = useCallback(
    (index: number, el: HTMLDivElement | null) => {
      flipTargetsRef.current.set(index, el);
    },
    []
  );

  const registerTriggerEl = useCallback(
    (index: number, el: HTMLButtonElement | null) => {
      triggerElsRef.current.set(index, el);
    },
    []
  );

  const handleOpenViewer = useCallback(
    (index: number) => {
      const flipEl = flipTargetsRef.current.get(index);
      if (flipEl && !reducedMotion) {
        try {
          pendingFlipStateRef.current = Flip.getState(flipEl);
        } catch {
          pendingFlipStateRef.current = null;
        }
      } else {
        pendingFlipStateRef.current = null;
      }
      setSelectedIndex(index);
    },
    [reducedMotion]
  );

  const handleCloseViewerComplete = useCallback(() => {
    setSelectedIndex(null);
    pendingFlipStateRef.current = null;
  }, []);

  const getFlipTargetEl = useCallback(
    (index: number) => flipTargetsRef.current.get(index) || null,
    []
  );

  const getTriggerEl = useCallback(
    (index: number) => triggerElsRef.current.get(index) || null,
    []
  );

  if (imagesList.length === 0) {
    return <NoData resultType="images" />;
  }

  return (
    <>
      <div
        ref={gridRef}
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 grid-flow-dense auto-rows-[138px] sm:auto-rows-[152px] lg:auto-rows-[160px] gap-2.5 sm:gap-3 animate-fade-in min-w-0"
      >
        {imagesList.map((img, i) => {
          const variant = getImageBentoVariant(img, i);
          const spanClasses = getImageBentoSpanClasses(variant);
          return (
            <ImageTile
              key={stableKeys[i]}
              img={img}
              index={i}
              spanClasses={spanClasses}
              variants={cardVariants}
              finePointer={finePointer}
              reducedMotion={reducedMotion}
              onOpen={handleOpenViewer}
              onImageLayoutReady={scheduleScrollRefresh}
              registerFlipTarget={registerFlipTarget}
              registerTriggerEl={registerTriggerEl}
            />
          );
        })}
      </div>

      {selectedIndex !== null && imagesList[selectedIndex] && (
        <ImageViewer
          images={imagesList}
          selectedIndex={selectedIndex}
          initialFlipState={pendingFlipStateRef.current}
          onSelectIndex={setSelectedIndex}
          onCloseComplete={handleCloseViewerComplete}
          getFlipTargetEl={getFlipTargetEl}
          getTriggerEl={getTriggerEl}
        />
      )}
    </>
  );
};
