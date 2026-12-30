import React, { useRef, useState } from "react";
import { FaArrowLeft, FaArrowRight, FaPause, FaPlay, FaVideo } from "react-icons/fa";
import { DEMO_SEARCH_VIDEO_URL } from "../../lib/demoMedia";
import { gsap, useGSAP, prefersReducedMotion } from "../../lib/motion";

interface DemoStepProps {
  onBack: () => void;
  onNext: () => void;
}

export default function DemoStep({ onBack, onNext }: DemoStepProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        "[data-gsap='demo-header']",
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.42, stagger: 0.06, clearProps: "transform" },
      ).fromTo(
        "[data-gsap='demo-player']",
        { y: 92, opacity: 0, scale: 0.9, rotationX: 14, transformOrigin: "50% 100%" },
        { y: 0, opacity: 1, scale: 1, rotationX: 0, duration: 0.85, ease: "power3.out", clearProps: "transform" },
        "-=0.2",
      );
    },
    { scope: containerRef },
  );

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div ref={containerRef} className="space-y-5" style={{ perspective: "1200px" }}>
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h1
          data-gsap="demo-header"
          className="text-2xl sm:text-4xl font-bold font-serif-lumen text-theme-text leading-tight"
        >
          How a query unfolds in <span className="italic text-theme-accent">real time.</span>
        </h1>
        <p data-gsap="demo-header" className="text-xs sm:text-sm text-theme-muted leading-relaxed">
          Instant suggestions, 1-click Deep Reader extraction, full-bleed photos &amp; videos, and seamless theme switching.
        </p>
      </div>

      <div
        data-gsap="demo-player"
        className="rounded-3xl overflow-hidden border border-theme-border/45 bg-black/95 shadow-[0_24px_64px_-12px_rgba(0,0,0,0.5)] relative"
      >
        <div className="aspect-video bg-black relative overflow-hidden">
          {videoFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-white/80 p-6 text-center">
              <FaVideo className="text-2xl text-theme-accent" />
              <p className="text-sm font-semibold">Walkthrough preview ready on home screen</p>
              <p className="text-xs text-white/60 max-w-md">
                Try live instant suggestions, visual Bento grids, and adaptive palettes directly from search.
              </p>
            </div>
          ) : (
            <video
              ref={videoRef}
              src={DEMO_SEARCH_VIDEO_URL}
              autoPlay
              muted
              loop
              playsInline
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onError={() => setVideoFailed(true)}
              aria-label="Ariser Discover search walkthrough demo"
              className="w-full h-full object-cover"
            />
          )}

          {!videoFailed && (
            <button
              type="button"
              onClick={togglePlayback}
              aria-label={isPlaying ? "Pause walkthrough video" : "Play walkthrough video"}
              className="absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-black/65 hover:bg-black/80 backdrop-blur-md text-white text-[11px] sm:text-xs font-semibold border border-white/15 transition cursor-pointer"
            >
              {isPlaying ? <FaPause className="text-[10px]" /> : <FaPlay className="text-[10px]" />}
              <span>{isPlaying ? "Pause" : "Play"}</span>
            </button>
          )}
        </div>
      </div>

      <p
        data-gsap="demo-header"
        className="text-center text-[11px] sm:text-xs font-medium text-theme-muted/85 max-w-md mx-auto leading-relaxed"
      >
        Press <span className="font-bold text-theme-text">/</span> anytime to jump to search &bull;
        Hover any photo or video to clear overlays.
      </p>

      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-theme-border/40 bg-theme-card/50 hover:bg-theme-card text-theme-text text-xs font-bold transition cursor-pointer"
        >
          <FaArrowLeft className="text-[10px]" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-theme-accent hover:bg-theme-accent-hover text-white text-sm font-bold shadow-md shadow-theme-accent/20 transition cursor-pointer"
        >
          <span>Pick Your Theme</span>
          <FaArrowRight className="text-xs" />
        </button>
      </div>
    </div>
  );
}
