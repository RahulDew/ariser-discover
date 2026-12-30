import { describe, it, expect, vi, afterEach } from "vitest";
import {
  gsap,
  Flip,
  ScrollTrigger,
  MOTION_CONFIG,
  MEDIA_QUERIES,
  prefersReducedMotion,
  isFinePointerDevice,
  createMotionMatchMedia,
} from "../motion";

describe("motion infrastructure", () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it("exports registered GSAP Flip and ScrollTrigger plugins", () => {
    expect(gsap).toBeDefined();
    expect(Flip).toBeDefined();
    expect(ScrollTrigger).toBeDefined();
    expect(typeof Flip.getState).toBe("function");
    expect(typeof ScrollTrigger.refresh).toBe("function");
    expect(MOTION_CONFIG.viewerDuration).toBeCloseTo(0.4);
  });

  it("reads reduced-motion and fine-pointer capabilities from matchMedia", () => {
    window.matchMedia = vi.fn((query: string) => ({
      matches: query === MEDIA_QUERIES.reducedMotion,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })) as unknown as typeof window.matchMedia;

    expect(prefersReducedMotion()).toBe(true);
    expect(isFinePointerDevice()).toBe(false);

    window.matchMedia = vi.fn((query: string) => ({
      matches: query === MEDIA_QUERIES.finePointer,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })) as unknown as typeof window.matchMedia;

    expect(prefersReducedMotion()).toBe(false);
    expect(isFinePointerDevice()).toBe(true);
  });

  it("creates and reverts a gsap.matchMedia controller cleanly", () => {
    const mm = createMotionMatchMedia();
    expect(typeof mm.add).toBe("function");
    expect(typeof mm.revert).toBe("function");
    mm.revert();
  });
});
