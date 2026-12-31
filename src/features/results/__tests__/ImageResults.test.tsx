import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, render, screen, fireEvent, waitFor } from "@testing-library/react";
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
    window.history.replaceState({ __TSR_index: 1 }, "", "/search?q=kyoto&type=images");
  });

  afterEach(() => {
    vi.restoreAllMocks();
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
    const overlayCaption = firstCard?.querySelector('[class*="from-black/90"]');
    expect(overlayCaption).toBeInTheDocument();
    expect(overlayCaption).toHaveClass("group-hover:opacity-0");

    // Close via Escape and verify scroll unlock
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
    render(<ImageResults data={{ images: sampleImages }} cardVariants={{}} />);

    fireEvent.click(
      screen.getByRole("button", { name: /Inspect image: Kyoto Bamboo Grove/i })
    );
    expect(await screen.findByRole("dialog")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Close image viewer/i }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(backSpy).toHaveBeenCalledTimes(1);
  });

  it("closes ImageViewer on browser back navigation without popping history twice", async () => {
    const backSpy = vi.spyOn(window.history, "back").mockImplementation(() => {});
    render(<ImageResults data={{ images: sampleImages }} cardVariants={{}} />);

    fireEvent.click(
      screen.getByRole("button", { name: /Inspect image: Kyoto Bamboo Grove/i })
    );

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(typeof window.history.state.__ariserModal).toBe("string");

    const prevState = { __TSR_index: 1 };
    window.history.replaceState(prevState, "", "/search?q=kyoto&type=images");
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
