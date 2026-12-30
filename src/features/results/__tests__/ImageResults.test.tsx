import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ImageResults } from "../ImageResults";
import { resetScrollLockForTests } from "../../../lib/a11y";

const sampleImages = [
  {
    title: "Kyoto Bamboo Grove",
    imageUrl: "https://example.com/kyoto.jpg",
    source: "Unsplash",
    link: "https://unsplash.com/photos/kyoto",
    imageWidth: 1600,
    imageHeight: 1200,
  },
  {
    title: "Broken Image Sample",
    imageUrl: "",
    source: "Example Blog",
    link: "https://example.com/blog/broken",
    imageWidth: 800,
    imageHeight: 1200,
  },
  {
    title: "Matcha Bowl",
    imageUrl: "https://example.com/matcha.jpg",
    source: "Tea House",
    link: "https://example.com/matcha",
  },
];

describe("ImageResults and ImageViewer", () => {
  beforeEach(() => {
    resetScrollLockForTests();
  });

  it("renders NoData when image array is empty", () => {
    render(<ImageResults data={{ images: [] }} cardVariants={{}} />);
    expect(screen.getByText(/No Images Available/i)).toBeInTheDocument();
  });

  it("opens viewer on thumbnail click, navigates with keyboard, and closes on Escape restoring scroll", async () => {
    render(<ImageResults data={{ images: sampleImages }} cardVariants={{}} />);

    const firstTrigger = screen.getByRole("button", {
      name: /Inspect image: Kyoto Bamboo Grove/i,
    });
    fireEvent.click(firstTrigger);

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");
    expect(screen.getByText("1 / 3")).toBeInTheDocument();

    // Navigate right to broken image and verify source link fallback renders inside viewer
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    expect(
      screen.getByText(/Preview could not be loaded directly in the viewer/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open Original Page/i })).toHaveAttribute(
      "href",
      "https://example.com/blog/broken"
    );

    // Overlay caption is rendered inside the image tile with a dark gradient that hides on hover
    const firstCard = firstTrigger.closest("article");
    const overlayCaption = firstCard?.querySelector('[class*="from-black/85"]');
    expect(overlayCaption).toBeInTheDocument();
    expect(overlayCaption).toHaveClass("group-hover:opacity-0");

    // Close via Escape and verify scroll unlock
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(document.body.style.overflow).toBe("");
  });
});
