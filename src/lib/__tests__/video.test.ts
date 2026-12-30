import { describe, it, expect } from "vitest";
import {
  isPlayableVideoUrl,
  detectVideoProvider,
  detectVideoOrientation,
  formatMediaTime,
  extractYouTubeVideoId,
  getVideoThumbnailCandidates,
} from "../video";

describe("video helpers", () => {
  it("extracts YouTube IDs and builds HD-first thumbnail fallback candidates", () => {
    expect(extractYouTubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");

    expect(
      getVideoThumbnailCandidates(
        "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        "https://encrypted-tbn0.gstatic.com/images?q=lowres"
      )
    ).toEqual([
      "https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
      "https://i.ytimg.com/vi/dQw4w9WgXcQ/sddefault.jpg",
      "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
      "https://encrypted-tbn0.gstatic.com/images?q=lowres",
    ]);
  });
  it("detects supported vs unsupported video URLs and providers", () => {
    expect(isPlayableVideoUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(true);
    expect(isPlayableVideoUrl("https://vimeo.com/123456")).toBe(true);
    expect(isPlayableVideoUrl("https://cdn.example.com/clip.mp4")).toBe(true);
    expect(isPlayableVideoUrl("https://www.tiktok.com/@user/video/123")).toBe(false);
    expect(isPlayableVideoUrl("")).toBe(false);

    expect(detectVideoProvider("https://youtu.be/abc")).toBe("YouTube");
    expect(detectVideoProvider("https://www.tiktok.com/@user/video/123")).toBe("TikTok");
    expect(detectVideoProvider("https://cdn.example.com/clip.webm")).toBe("Direct Video");
  });

  it("infers orientation from shorts URLs or natural/metadata dimensions", () => {
    expect(detectVideoOrientation({ link: "https://youtube.com/shorts/abc" })).toBe("portrait");
    expect(detectVideoOrientation({ link: "https://youtube.com/watch?v=abc" }, { width: 720, height: 1280 })).toBe("portrait");
    expect(detectVideoOrientation({ link: "https://youtube.com/watch?v=abc" }, { width: 1280, height: 720 })).toBe("landscape");
    expect(detectVideoOrientation({ link: "https://youtube.com/watch?v=abc" })).toBe("unknown");
  });

  it("formats media timestamps safely", () => {
    expect(formatMediaTime(0)).toBe("0:00");
    expect(formatMediaTime(65)).toBe("1:05");
    expect(formatMediaTime(3665)).toBe("1:01:05");
    expect(formatMediaTime(-5)).toBe("0:00");
  });
});
