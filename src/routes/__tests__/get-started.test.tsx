import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { GetStartedComponent } from "../get-started";
import { DEFAULT_DEMO_VIDEO_URL, DEMO_SEARCH_VIDEO_URL, resolveDemoVideoUrl } from "../../lib/demoMedia";
import { gsap } from "../../lib/motion";
import { useAppStore } from "../../store/useAppStore";

const navigateMock = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  createRootRoute: (opts: unknown) => opts,
  createRoute: (opts: unknown) => opts,
  useRouter: () => ({ navigate: navigateMock }),
}));

describe("GetStarted onboarding flow", () => {
  beforeEach(() => {
    navigateMock.mockReset();
    useAppStore.setState({
      themeId: "apricot",
      mode: "light",
      hasCompletedOnboarding: false,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    gsap.globalTimeline.clear();
  });

  it("renders architectural search workspace SVG skeleton and completes 3-step timeline flow", () => {
    render(<GetStartedComponent />);

    const progress = screen.getByRole("progressbar", { name: /Onboarding progress/i });
    expect(progress).toHaveAttribute("aria-valuenow", "1");
    expect(screen.queryByRole("button", { name: /01 Overview/i })).not.toBeInTheDocument();

    expect(screen.getByText(/Discover the web/i)).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /Architectural skeleton of the Ariser Discover search workspace/i }),
    ).toBeInTheDocument();

    const ctaBtn = screen.getByRole("button", { name: "See how search works" });
    fireEvent.click(ctaBtn);
    expect(progress).toHaveAttribute("aria-valuenow", "2");
    expect(screen.queryByText(/HD TOUR/i)).not.toBeInTheDocument();

    const demoVideo = screen.getByLabelText(/Ariser Discover search walkthrough demo/i);
    expect(demoVideo).toHaveAttribute("src", DEMO_SEARCH_VIDEO_URL);
    expect(resolveDemoVideoUrl(" https://cdn.sanity.io/demo.mp4 ")).toBe("https://cdn.sanity.io/demo.mp4");
    expect(resolveDemoVideoUrl("   ")).toBe(DEFAULT_DEMO_VIDEO_URL);
    fireEvent.click(screen.getByRole("button", { name: /Pick Your Theme/i }));
    expect(progress).toHaveAttribute("aria-valuenow", "3");

    fireEvent.click(screen.getByRole("button", { name: /^Dark$/i }));
    fireEvent.click(screen.getByRole("button", { name: /Marina/i }));
    expect(useAppStore.getState().themeId).toBe("marina");
    expect(useAppStore.getState().mode).toBe("dark");

    fireEvent.click(screen.getByRole("button", { name: /Start Searching/i }));
    expect(useAppStore.getState().hasCompletedOnboarding).toBe(true);
    expect(navigateMock).toHaveBeenCalledWith({ to: "/", replace: true });
  });

  it("marks onboarding complete and returns home when Skip tour is clicked", () => {
    render(<GetStartedComponent />);

    fireEvent.click(screen.getByRole("button", { name: /Skip tour/i }));
    expect(useAppStore.getState().hasCompletedOnboarding).toBe(true);
    expect(navigateMock).toHaveBeenCalledWith({ to: "/", replace: true });
  });

  it("skips infinite CTA animations when reduced motion is preferred", () => {
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: (query: string) => ({
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }),
    });

    try {
      const { container } = render(<GetStartedComponent />);
      const haloEl = container.querySelector("[data-gsap='cta-halo']");
      const shimmerEl = container.querySelector("[data-gsap='cta-shimmer']");
      expect(haloEl).not.toBeNull();
      expect(shimmerEl).not.toBeNull();
      expect(gsap.getTweensOf(haloEl)).toHaveLength(0);
      expect(gsap.getTweensOf(shimmerEl)).toHaveLength(0);

      fireEvent.click(screen.getByRole("button", { name: "See how search works" }));
      expect(screen.getByRole("progressbar", { name: /Onboarding progress/i })).toHaveAttribute("aria-valuenow", "2");
    } finally {
      Object.defineProperty(window, "matchMedia", {
        configurable: true,
        writable: true,
        value: originalMatchMedia,
      });
    }
  });
});
