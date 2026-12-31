export const DEFAULT_DEMO_VIDEO_URL = "/demo/ariser-search-demo.mp4";

/** Resolves the onboarding demo video URL, allowing CDN override via VITE_DEMO_VIDEO_URL. */
export function resolveDemoVideoUrl(override: string | undefined = import.meta.env.VITE_DEMO_VIDEO_URL): string {
  const trimmed = typeof override === "string" ? override.trim() : "";
  return trimmed || DEFAULT_DEMO_VIDEO_URL;
}

export const DEMO_SEARCH_VIDEO_URL = resolveDemoVideoUrl();
