import React from "react";
import { searchRoute } from "../routes/search";

/**
 * Loading — type-aware skeleton loaders that mirror the real result layouts.
 * Each skeleton matches the exact structure of its result component.
 */
const Loading: React.FC = () => {
  const { type } = searchRoute.useSearch();
  return (
    <div className="w-full animate-pulse select-none pointer-events-none">
      {renderSkeletons(type || "search")}
    </div>
  );
};

// Shimmer base class reused across all skeletons
const shimmer = "bg-theme-text/8 rounded-full";
const shimmerAccent = "bg-theme-accent/15 rounded-full";

function renderSkeletons(type: string) {
  switch (type) {

    /* ── IMAGES ─────────────────────────────────────────── */
    case "images":
      return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 grid-flow-dense auto-rows-[138px] sm:auto-rows-[152px] lg:auto-rows-[160px] gap-2.5 sm:gap-3">
          {Array.from({ length: 12 }).map((_, i) => {
            const spanClass =
              i === 0 || i === 9
                ? "col-span-2 row-span-2"
                : i % 7 === 2
                ? "col-span-1 row-span-2"
                : i % 5 === 4
                ? "col-span-1 sm:col-span-2 row-span-1"
                : "col-span-1 row-span-1";
            return (
              <div
                key={i}
                className={`relative rounded-2xl overflow-hidden bg-theme-card/30 ring-1 ring-inset ring-theme-border/25 ${spanClass}`}
              >
                <div className="w-full h-full bg-theme-accent/10" />
                <div className="absolute inset-x-3 bottom-3 space-y-1.5">
                  <div className={`h-2 w-1/3 ${shimmer}`} />
                  <div className={`h-2.5 w-3/4 ${shimmer}`} />
                </div>
              </div>
            );
          })}
        </div>
      );

    /* ── VIDEOS ─────────────────────────────────────────── */
    case "videos":
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 grid-flow-dense gap-3 md:gap-4">
          {Array.from({ length: 6 }).map((_, i) => {
            const isWide = i === 0 || i === 3;
            return (
              <div
                key={i}
                className={`relative rounded-2xl overflow-hidden bg-theme-card/30 ring-1 ring-inset ring-theme-border/25 ${
                  isWide ? "col-span-1 sm:col-span-2 lg:col-span-2 aspect-video sm:aspect-[21/10]" : "col-span-1 aspect-video"
                }`}
              >
                <div className="w-full h-full bg-theme-accent/10" />
                <div className="absolute inset-x-3.5 bottom-3 space-y-1.5">
                  <div className={`h-2.5 w-20 ${shimmerAccent}`} />
                  <div className={`h-3 w-3/4 ${shimmer}`} style={{ borderRadius: "4px" }} />
                  <div className={`h-2 w-1/2 ${shimmer}`} />
                </div>
              </div>
            );
          })}
        </div>
      );

    /* ── NEWS ────────────────────────────────────────────── */
    case "news":
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex gap-4 justify-between items-center p-5 rounded-3xl bg-theme-card/35 ring-1 ring-inset ring-theme-border/25">
              <div className="flex-grow space-y-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-theme-text/10" />
                  <div className={`h-2.5 w-20 ${shimmerAccent}`} />
                  <div className={`h-2.5 w-14 ${shimmer}`} />
                </div>
                <div className={`h-4 w-4/5 ${shimmer}`} style={{ borderRadius: "6px" }} />
                <div className={`h-4 w-3/5 ${shimmer}`} style={{ borderRadius: "6px" }} />
                <div className={`h-3 w-5/6 ${shimmer}`} />
              </div>
              <div className="w-24 h-24 rounded-2xl bg-theme-accent/10 shrink-0" />
            </div>
          ))}
        </div>
      );

    /* ── SHOPPING ───────────────────────────────────────── */
    case "shopping":
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-theme-card/30 ring-1 ring-inset ring-theme-border/25">
              <div className="w-full h-full bg-theme-accent/8" />
              <div className="absolute inset-x-4 bottom-4 space-y-2">
                <div className={`h-2 w-16 ${shimmer}`} />
                <div className={`h-3.5 w-4/5 ${shimmerAccent}`} style={{ borderRadius: "4px" }} />
                <div className="flex justify-between items-center pt-1">
                  <div className={`h-4 w-12 ${shimmer}`} />
                  <div className={`h-6 w-14 rounded-full ${shimmerAccent}`} />
                </div>
              </div>
            </div>
          ))}
        </div>
      );

    /* ── MAPS / PLACES ──────────────────────────────────── */
    case "maps":
    case "places":
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="p-5 rounded-3xl border border-theme-border/35 bg-theme-card/20 space-y-4">
              <div className="flex justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className={`h-4 w-24 ${shimmerAccent}`} />
                  <div className={`h-5 w-3/4 ${shimmer}`} style={{ borderRadius: "6px" }} />
                  <div className={`h-3 w-5/6 ${shimmer}`} />
                </div>
                <div className="w-20 h-20 rounded-2xl bg-theme-accent/10 shrink-0" />
              </div>
              <div className="flex gap-2 pt-2 border-t border-theme-border/30">
                <div className={`h-8 w-28 rounded-full ${shimmerAccent}`} />
                <div className={`h-8 w-24 rounded-full ${shimmer}`} />
              </div>
            </div>
          ))}
        </div>
      );

    /* ── SCHOLAR ────────────────────────────────────────── */
    case "scholar":
      return (
        <div className="space-y-6 max-w-4xl">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="p-6 border border-theme-border/35 bg-theme-card/20 rounded-3xl space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-theme-text/8" />
                  <div className={`h-2.5 w-24 ${shimmer}`} />
                </div>
                <div className={`h-5 w-24 rounded-full ${shimmerAccent}`} />
              </div>
              <div className={`h-5 w-3/4 ${shimmerAccent}`} style={{ borderRadius: "4px" }} />
              <div className={`h-3 w-48 ${shimmer}`} />
              <div className="space-y-1.5">
                <div className={`h-3 w-full ${shimmer}`} />
                <div className={`h-3 w-5/6 ${shimmer}`} />
              </div>
              <div className={`h-8 w-28 rounded-full ${shimmer}`} />
            </div>
          ))}
        </div>
      );

    /* ── WEB / ALL ───────────────────────────────────────── */
    case "search":
    default:
      return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left column */}
          <div className="lg:col-span-8 space-y-0">

            {/* Ariser Summary skeleton */}
            <div className="border border-theme-accent/20 bg-theme-accent/5 p-6 rounded-3xl mb-5 space-y-3">
              <div className={`h-2 w-24 ${shimmerAccent}`} />
              <div className="space-y-2 pt-1">
                <div className={`h-4 w-full ${shimmer}`} style={{ borderRadius: "6px" }} />
                <div className={`h-4 w-5/6 ${shimmer}`} style={{ borderRadius: "6px" }} />
                <div className={`h-4 w-4/6 ${shimmer}`} style={{ borderRadius: "6px" }} />
              </div>
              <div className="flex gap-2 pt-2">
                <div className={`h-6 w-20 rounded-full ${shimmer}`} />
                <div className={`h-6 w-24 rounded-full ${shimmer}`} />
                <div className={`h-6 w-16 rounded-full ${shimmer}`} />
              </div>
            </div>

            {/* Result rows — no cards, just dividers */}
            <div className="divide-y divide-theme-border/35">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="py-5 first:pt-0 space-y-2">
                  {/* Breadcrumb row */}
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-theme-text/8" />
                    <div className={`h-2.5 w-36 ${shimmer}`} />
                  </div>
                  {/* Title */}
                  <div className={`h-6 w-3/4 ${shimmerAccent}`} style={{ borderRadius: "6px" }} />
                  {/* Snippet */}
                  <div className="space-y-1.5 pt-0.5">
                    <div className={`h-3 w-full ${shimmer}`} />
                    <div className={`h-3 w-5/6 ${shimmer}`} />
                    <div className={`h-3 w-2/3 ${shimmer}`} />
                  </div>
                  {/* Pills */}
                  <div className="flex gap-2 pt-1">
                    {i === 0 && <div className={`h-5 w-20 rounded-full ${shimmerAccent}`} />}
                    <div className={`h-5 w-28 rounded-full ${shimmer}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right column */}
          <div className="lg:col-span-4 space-y-6">
            {/* PAA skeleton */}
            <div className="space-y-2">
              <div className={`h-2 w-28 ${shimmer} mb-3`} />
              <div className="border border-theme-border/35 rounded-3xl overflow-hidden divide-y divide-theme-border/30">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="px-4 py-4 flex items-center justify-between">
                    <div className={`h-3 w-4/5 ${shimmer}`} />
                    <div className="w-3 h-3 rounded-full bg-theme-text/8" />
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Facts skeleton */}
            <div className="space-y-2">
              <div className={`h-2 w-20 ${shimmer} mb-3`} />
              <div className="border border-theme-border/35 rounded-3xl overflow-hidden">
                <div className="px-5 py-4 border-b border-theme-border/30 bg-theme-accent/5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-theme-accent/15 flex-shrink-0" />
                    <div className={`h-4 w-32 ${shimmerAccent}`} style={{ borderRadius: "6px" }} />
                  </div>
                  <div className="h-4 w-16 rounded-full bg-theme-accent/10" />
                </div>
                <div className="p-5 space-y-4">
                  <div className="space-y-1.5">
                    <div className={`h-3 w-full ${shimmer}`} />
                    <div className={`h-3 w-4/5 ${shimmer}`} />
                  </div>
                  <div className="border-t border-theme-border/30 pt-4 space-y-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="flex justify-between">
                        <div className={`h-3 w-1/3 ${shimmer}`} />
                        <div className={`h-3 w-1/4 ${shimmer}`} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
  }
}

export default Loading;
