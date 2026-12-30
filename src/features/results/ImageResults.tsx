import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FaExpandAlt, FaExternalLinkAlt, FaImage } from "react-icons/fa";
import { NoData } from "../../components/NoData";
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

  return (
    <motion.article
      variants={variants}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`group flex flex-col min-w-0 h-full rounded-2xl overflow-hidden border border-theme-border bg-theme-card/45 shadow-xs hover:shadow-md hover:border-theme-accent/35 transition-[border-color,box-shadow] duration-200 ${spanClasses}`}
    >
      {/* Thumbnail trigger button */}
      <button
        ref={(el) => registerTriggerEl(index, el)}
        type="button"
        onClick={() => onOpen(index)}
        aria-label={`Inspect image: ${img.title}`}
        className="relative flex-1 min-h-0 w-full overflow-hidden bg-theme-card/30 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent focus-visible:ring-inset cursor-zoom-in"
      >
        {/* GSAP Flip wrapper (separate from outer Framer Motion cell & inner parallax) */}
        <div
          ref={flipWrapperRef}
          className="relative w-full h-full overflow-hidden"
        >
          {errored || !img.imageUrl ? (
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
                  src={img.imageUrl}
                  alt={img.title}
                  loading="lazy"
                  decoding="async"
                  onLoad={onImageLayoutReady}
                  onError={() => {
                    setErrored(true);
                    onImageLayoutReady();
                  }}
                  className="w-full h-full object-cover transition-transform duration-[180ms] ease-out group-hover:scale-[1.04]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Hover affordances: Expand icon & dimensions badge */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200 pointer-events-none flex flex-col justify-between p-2">
          <div className="flex justify-end">
            <span className="w-6 h-6 rounded-full bg-black/60 text-white/90 flex items-center justify-center backdrop-blur-sm">
              <FaExpandAlt className="text-[10px]" />
            </span>
          </div>
          {hasDimensions && (
            <div className="flex justify-end">
              <span className="text-[9px] text-white/90 font-mono font-bold bg-black/65 px-1.5 py-0.5 rounded backdrop-blur-sm">
                {img.imageWidth}×{img.imageHeight}
              </span>
            </div>
          )}
        </div>
      </button>

      {/* Caption with original page link */}
      <div className="px-2.5 py-2 shrink-0 border-t border-theme-border/35 bg-theme-card/55 flex items-center justify-between gap-2 min-w-0">
        <a
          href={img.link}
          target="_blank"
          rel="noopener noreferrer"
          title={`${img.title} (${sourceLabel})`}
          className="min-w-0 flex-1 group/link block focus:outline-none focus-visible:underline"
        >
          <p className="text-[10px] font-semibold text-theme-text/55 group-hover/link:text-theme-accent transition-colors truncate">
            {sourceLabel}
          </p>
          <p className="text-[11px] font-semibold text-theme-text/85 group-hover/link:text-theme-accent transition-colors truncate leading-snug">
            {img.title}
          </p>
        </a>
        <a
          href={img.link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open source page for ${img.title}`}
          className="p-1.5 rounded-full text-theme-text/45 hover:text-theme-accent hover:bg-theme-accent/10 transition flex-shrink-0"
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
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 grid-flow-dense auto-rows-[138px] sm:auto-rows-[152px] lg:auto-rows-[160px] gap-2.5 sm:gap-3 animate-fade-in min-w-0"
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
