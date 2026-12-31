import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, render, screen, fireEvent, waitFor } from "@testing-library/react";
import { VideoResults } from "../VideoResults";
import { resetScrollLockForTests } from "../../../lib/a11y";

const sampleVideos = [
  {
    title: "Kyoto Morning Walk",
    link: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    snippet: "Peaceful walk through Kyoto.",
    imageUrl: "https://example.com/kyoto-thumb.jpg",
    duration: "4:12",
    source: "YouTube",
    channel: "Japan Trails",
  },
  {
    title: "Matcha Whisking Short",
    link: "https://www.tiktok.com/@tea/video/98765",
    snippet: "Vertical clip on TikTok.",
    imageUrl: "https://example.com/tiktok-thumb.jpg",
    duration: "0:35",
    source: "TikTok",
    channel: "Tea Craft",
  },
];

describe("VideoResults and VideoViewer", () => {
  beforeEach(() => {
    resetScrollLockForTests();
    window.history.replaceState({ __TSR_index: 1 }, "", "/search?q=kyoto&type=videos");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders NoData when video array is empty", () => {
    render(<VideoResults data={{ videos: [] }} cardVariants={{}} />);
    expect(screen.getByText(/No Videos Available/i)).toBeInTheDocument();
  });

  it("opens VideoViewer with controls, falls back cleanly on unsupported embeds, and closes via Escape", async () => {
    render(<VideoResults data={{ videos: sampleVideos }} cardVariants={{}} />);

    const firstTrigger = screen.getByRole("button", {
      name: /Play video: Kyoto Morning Walk/i,
    });
    const firstCard = firstTrigger.closest("article");
    const overlay = firstCard?.querySelector('[class*="from-black/90"]');
    expect(overlay).toBeInTheDocument();
    expect(overlay).toHaveClass("group-hover:opacity-0");

    fireEvent.click(firstTrigger);

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");
    expect(screen.getByRole("button", { name: /Pause video/i })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: /Seek video/i })).toBeInTheDocument();

    // Navigate to TikTok entry and verify unsupported embed fallback with external watch link
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("2 / 2")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Watch on TikTok/i })).toHaveAttribute(
      "href",
      "https://www.tiktok.com/@tea/video/98765"
    );

    const backSpy = vi.spyOn(window.history, "back").mockImplementation(() => {});
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(backSpy).toHaveBeenCalledTimes(1);
    expect(document.body.style.overflow).toBe("");
  });

  it("pops the modal history entry once when closed via Close button", async () => {
    const backSpy = vi.spyOn(window.history, "back").mockImplementation(() => {});
    render(<VideoResults data={{ videos: sampleVideos }} cardVariants={{}} />);

    fireEvent.click(
      screen.getByRole("button", { name: /Play video: Kyoto Morning Walk/i })
    );
    expect(await screen.findByRole("dialog")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Close video viewer/i }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(backSpy).toHaveBeenCalledTimes(1);
  });

  it("closes VideoViewer on browser back navigation without popping history twice", async () => {
    const backSpy = vi.spyOn(window.history, "back").mockImplementation(() => {});
    render(<VideoResults data={{ videos: sampleVideos }} cardVariants={{}} />);

    fireEvent.click(
      screen.getByRole("button", { name: /Play video: Kyoto Morning Walk/i })
    );

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(typeof window.history.state.__ariserModal).toBe("string");

    const prevState = { __TSR_index: 1 };
    window.history.replaceState(prevState, "", "/search?q=kyoto&type=videos");
    act(() => {
      window.dispatchEvent(new PopStateEvent("popstate", { state: prevState }));
    });

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(backSpy).not.toHaveBeenCalled();
    expect(document.body.style.overflow).toBe("");
  });
});
