export interface WalkthroughChapter {
  id: string;
  step: string;
  title: string;
  detail: string;
}

/**
 * Resolves the demo walkthrough video URL. Defaults to our locally recorded
 * walkthrough clip and can be overridden cleanly with a Sanity CDN URL via
 * `VITE_DEMO_VIDEO_URL`.
 */
export const DEMO_SEARCH_VIDEO_URL =
  import.meta.env.VITE_DEMO_VIDEO_URL || "/demo/ariser-search-demo.mp4";

export const DEMO_WALKTHROUGH_CHAPTERS: WalkthroughChapter[] = [
  {
    id: "search",
    step: "01",
    title: "Instant Suggestions & Clean Results",
    detail: "Type anywhere, press / anytime, and scan structured highlights, Knowledge Graph facts, and real site icons.",
  },
  {
    id: "visuals",
    step: "02",
    title: "Full-Bleed Images, HD Videos & Shopping",
    detail: "Metadata sits neatly inside dark gradient scrims and fades away on hover so artwork plays unobstructed.",
  },
  {
    id: "dock",
    step: "03",
    title: "Floating Dock & Instant Themes",
    detail: "Reach the bottom command bar effortlessly and dissolve seamlessly across 8 Light and Dark color palettes.",
  },
];
