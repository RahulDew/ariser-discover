/** Resolves the onboarding demo video URL, allowing CDN override via VITE_DEMO_VIDEO_URL. */
export const DEMO_SEARCH_VIDEO_URL =
  import.meta.env.VITE_DEMO_VIDEO_URL || "/demo/ariser-search-demo.mp4";
