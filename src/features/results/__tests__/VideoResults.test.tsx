import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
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

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(document.body.style.overflow).toBe("");
  });
});
