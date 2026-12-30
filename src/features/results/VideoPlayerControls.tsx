import React from "react";
import {
  FaCompress,
  FaExpand,
  FaExternalLinkAlt,
  FaPause,
  FaPlay,
  FaVideo,
  FaVolumeMute,
  FaVolumeUp,
} from "react-icons/fa";
import { formatMediaTime } from "../../lib/video";
import { sanitizeHttpUrl } from "../../lib/url";
import { VideoThumbnail } from "./VideoThumbnail";

interface VideoPlayerControlsProps {
  playing: boolean;
  muted: boolean;
  playedSeconds: number;
  durationSeconds: number;
  fallbackDurationLabel?: string;
  isFullscreen: boolean;
  canFullscreen: boolean;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onSeekStart: () => void;
  onSeekChange: (seconds: number) => void;
  onSeekCommit: (seconds: number) => void;
  onToggleFullscreen: () => void;
}

export const VideoPlayerControls: React.FC<VideoPlayerControlsProps> = ({
  playing,
  muted,
  playedSeconds,
  durationSeconds,
  fallbackDurationLabel,
  isFullscreen,
  canFullscreen,
  onTogglePlay,
  onToggleMute,
  onSeekStart,
  onSeekChange,
  onSeekCommit,
  onToggleFullscreen,
}) => {
  const maxSeconds = durationSeconds > 0 ? durationSeconds : 100;

  return (
    <div
      data-no-drag="true"
      className="px-3.5 py-2.5 bg-neutral-900/95 border-t border-white/10 flex items-center gap-2.5 text-white"
    >
      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={playing ? "Pause video" : "Play video"}
        className="w-8 h-8 rounded-full bg-theme-accent hover:bg-theme-accent-hover flex items-center justify-center flex-shrink-0 transition"
      >
        {playing ? <FaPause className="text-xs" /> : <FaPlay className="text-xs ml-0.5" />}
      </button>

      <button
        type="button"
        onClick={onToggleMute}
        aria-label={muted ? "Unmute video" : "Mute video"}
        className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center flex-shrink-0 transition"
      >
        {muted ? <FaVolumeMute className="text-xs" /> : <FaVolumeUp className="text-xs" />}
      </button>

      <input
        type="range"
        aria-label="Seek video"
        min={0}
        max={maxSeconds}
        step={0.5}
        value={Math.min(playedSeconds, maxSeconds)}
        onMouseDown={onSeekStart}
        onTouchStart={onSeekStart}
        onChange={(e) => onSeekChange(Number(e.target.value))}
        onMouseUp={(e) => onSeekCommit(Number((e.target as HTMLInputElement).value))}
        onTouchEnd={(e) => onSeekCommit(Number((e.target as HTMLInputElement).value))}
        className="flex-1 h-1.5 accent-[var(--color-accent)] cursor-pointer"
      />

      <span className="text-[10px] font-mono text-white/70 flex-shrink-0">
        {formatMediaTime(playedSeconds)} /{" "}
        {durationSeconds > 0 ? formatMediaTime(durationSeconds) : fallbackDurationLabel || "0:00"}
      </span>

      {canFullscreen && (
        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center flex-shrink-0 transition"
        >
          {isFullscreen ? <FaCompress className="text-xs" /> : <FaExpand className="text-xs" />}
        </button>
      )}
    </div>
  );
};

interface VideoEmbedFallbackProps {
  title: string;
  source: string;
  provider: string;
  link: string;
  imageUrl?: string;
}

export const VideoEmbedFallback: React.FC<VideoEmbedFallbackProps> = ({
  title,
  source,
  provider,
  link,
  imageUrl,
}) => (
  <div className="w-full h-full relative flex flex-col items-center justify-center text-center p-6 gap-4">
    <VideoThumbnail
      link={link}
      imageUrl={imageUrl}
      alt={title}
      loading="eager"
      className="absolute inset-0 w-full h-full object-cover opacity-30 blur-[2px]"
    />
    <div className="relative z-10 flex flex-col items-center gap-3 max-w-sm">
      <span className="w-12 h-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white">
        <FaVideo className="text-lg" />
      </span>
      <p className="text-xs sm:text-sm font-bold text-white/95 line-clamp-2">{title}</p>
      <p className="text-[11px] text-white/70">
        Inline playback is unavailable for {provider}. Watch directly on {source}.
      </p>
      <a
        href={sanitizeHttpUrl(link)}
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-theme-accent hover:bg-theme-accent-hover text-white text-xs font-bold shadow-lg"
      >
        <span>Watch on {source}</span>
        <FaExternalLinkAlt className="text-[10px]" />
      </a>
    </div>
  </div>
);
