import React, { useRef, useState } from "react";
import { FaArrowLeft, FaArrowRight, FaPause, FaPlay, FaVideo } from "react-icons/fa";
import { DEMO_SEARCH_VIDEO_URL, DEMO_WALKTHROUGH_CHAPTERS } from "../../lib/demoMedia";
import { gsap, useGSAP, prefersReducedMotion } from "../../lib/motion";
import {
  AriserHorizonMarkSvg,
  SearchArtworkSvg,
  VideosArtworkSvg,
  SearchTypesArtworkSvg,
} from "./svg/OnboardingSvgs";

interface DemoStepProps {
  onBack: () => void;
  onNext: () => void;
}

const CHAPTER_ARTWORK = [SearchArtworkSvg, VideosArtworkSvg, SearchTypesArtworkSvg];

export default function DemoStep({ onBack, onNext }: DemoStepProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeChapter, setActiveChapter] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        "[data-gsap='demo-header']",
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.07, clearProps: "transform" },
      )
        .fromTo(
          "[data-gsap='demo-player']",
          { scale: 0.97, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.45, clearProps: "transform" },
          "-=0.2",
        )
        .fromTo(
          "[data-gsap='demo-chapter']",
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.35, stagger: 0.06, clearProps: "transform" },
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

  const selectChapter = (idx: number) => {
    setActiveChapter(idx);
    const video = videoRef.current;
    if (!video || videoFailed) return;
    const total = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 12;
    video.currentTime = (total * idx) / DEMO_WALKTHROUGH_CHAPTERS.length;
    if (video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  return (
    <div ref={containerRef} className="space-y-5">
      <div className="text-center max-w-2xl mx-auto space-y-2.5">
        <div
          data-gsap="demo-header"
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-theme-accent/10 border border-theme-accent/25 text-theme-accent text-[11px] font-bold uppercase tracking-widest"
        >
          <span>Step 2 of 3</span>
          <span className="opacity-40">&bull;</span>
          <span>Live Walkthrough</span>
        </div>

        <h1
          data-gsap="demo-header"
          className="text-2xl sm:text-4xl font-bold font-serif-lumen text-theme-text leading-tight"
        >
          How a query unfolds in <span className="italic text-theme-accent">real time.</span>
        </h1>
      </div>

      <div
        data-gsap="demo-player"
        className="rounded-3xl overflow-hidden border border-theme-border/45 bg-theme-card/75 backdrop-blur-xl shadow-[0_22px_54px_-14px_rgba(0,0,0,0.42)]"
      >
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-theme-border/35 bg-theme-bg/70 select-none">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-theme-text/20" />
            <span className="w-2.5 h-2.5 rounded-full bg-theme-text/20" />
            <span className="w-2.5 h-2.5 rounded-full bg-theme-accent/70" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-theme-input/80 border border-theme-border/35 text-[11px] font-medium text-theme-muted max-w-[260px] truncate">
            <AriserHorizonMarkSvg className="w-3.5 h-3.5 text-theme-text shrink-0" />
            <span className="truncate">ariser.discover/search?q=kyoto</span>
          </div>

          <span className="text-[10px] font-extrabold uppercase tracking-wider text-theme-accent">
            HD Tour
          </span>
        </div>

        <div className="aspect-video bg-black/90 relative overflow-hidden">
          {videoFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-white/80 p-6 text-center">
              <FaVideo className="text-2xl text-theme-accent" />
              <p className="text-sm font-semibold">Walkthrough preview ready on home screen</p>
              <p className="text-xs text-white/60 max-w-md">
                {DEMO_WALKTHROUGH_CHAPTERS[activeChapter]?.detail}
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
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/65 hover:bg-black/80 backdrop-blur-md text-white text-xs font-semibold border border-white/15 transition cursor-pointer"
            >
              {isPlaying ? <FaPause className="text-[10px]" /> : <FaPlay className="text-[10px]" />}
              <span>{isPlaying ? "Pause" : "Play"}</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {DEMO_WALKTHROUGH_CHAPTERS.map((chapter, idx) => {
          const isActive = idx === activeChapter;
          const ChapterSvg = CHAPTER_ARTWORK[idx] || SearchArtworkSvg;
          return (
            <button
              key={chapter.id}
              type="button"
              data-gsap="demo-chapter"
              onClick={() => selectChapter(idx)}
              className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                isActive
                  ? "bg-theme-card border-theme-accent/55 shadow-xs"
                  : "bg-theme-card/45 border-theme-border/35 hover:bg-theme-card/75"
              }`}
            >
              <div className="w-12 h-9 rounded-lg bg-theme-bg/75 border border-theme-border/30 p-1 shrink-0 mt-0.5">
                <ChapterSvg className="w-full h-full" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="text-[10px] font-extrabold text-theme-accent">{chapter.step}</span>
                  <span className="text-xs font-bold text-theme-text truncate">{chapter.title}</span>
                </div>
                <p className="text-[11px] text-theme-muted leading-relaxed line-clamp-2">{chapter.detail}</p>
              </div>
            </button>
          );
        })}
      </div>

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
