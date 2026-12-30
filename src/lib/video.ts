import ReactPlayer from "react-player";

export type VideoOrientation = "portrait" | "landscape" | "unknown";

export interface VideoOrientationInput {
  link?: string;
  imageWidth?: number;
  imageHeight?: number;
}

const FALLBACK_PLAYABLE_REGEX =
  /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/|vimeo\.com\/|dailymotion\.com\/|dai\.ly\/|twitch\.tv\/|streamable\.com\/|wistia\.(?:com|net)\/|\.(?:mp4|webm|mov|m4v|m3u8|og[gv])(?:$|\?))/i;

/**
 * Determine whether ReactPlayer supports inline embed/file playback for a URL.
 */
export function isPlayableVideoUrl(url?: string | null): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;

  const canPlayFn = (ReactPlayer as unknown as { canPlay?: (u: string) => boolean }).canPlay;
  if (typeof canPlayFn === "function") {
    return canPlayFn(trimmed);
  }
  return FALLBACK_PLAYABLE_REGEX.test(trimmed);
}

/**
 * Return a human-readable provider label for unsupported or playable embeds.
 */
export function detectVideoProvider(url?: string | null): string {
  if (!url) return "External Video";
  const lower = url.toLowerCase();
  if (lower.includes("youtube.com") || lower.includes("youtu.be")) return "YouTube";
  if (lower.includes("vimeo.com")) return "Vimeo";
  if (lower.includes("dailymotion.com") || lower.includes("dai.ly")) return "Dailymotion";
  if (lower.includes("twitch.tv")) return "Twitch";
  if (lower.includes("tiktok.com")) return "TikTok";
  if (lower.includes("instagram.com")) return "Instagram";
  if (lower.includes("facebook.com") || lower.includes("fb.watch")) return "Facebook";
  if (lower.includes("streamable.com")) return "Streamable";
  if (/\.(mp4|webm|mov|m4v|m3u8|og[gv])($|\?)/i.test(lower)) return "Direct Video";
  return "External Video";
}

/**
 * Infer video orientation when explicit dimensions or vertical URL paths (e.g. Shorts) are known.
 */
export function detectVideoOrientation(
  video: VideoOrientationInput,
  naturalDims?: { width: number; height: number } | null
): VideoOrientation {
  const url = video.link?.toLowerCase() || "";
  if (
    url.includes("youtube.com/shorts/") ||
    url.includes("/reel/") ||
    url.includes("/reels/") ||
    url.includes("tiktok.com/")
  ) {
    return "portrait";
  }

  const w = naturalDims?.width ?? video.imageWidth;
  const h = naturalDims?.height ?? video.imageHeight;
  if (typeof w === "number" && typeof h === "number" && Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
    const ratio = w / h;
    if (ratio < 0.85) return "portrait";
    if (ratio >= 1.1) return "landscape";
  }

  return "unknown";
}

export function formatMediaTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "0:00";
  const rounded = Math.floor(totalSeconds);
  const hrs = Math.floor(rounded / 3600);
  const mins = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;
  const paddedSecs = secs < 10 ? `0${secs}` : `${secs}`;
  if (hrs > 0) {
    const paddedMins = mins < 10 ? `0${mins}` : `${mins}`;
    return `${hrs}:${paddedMins}:${paddedSecs}`;
  }
  return `${mins}:${paddedSecs}`;
}
