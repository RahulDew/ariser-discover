import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { HomeComponent } from "../index";
import { useAppStore } from "../../store/useAppStore";

const navigateMock = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  createRootRoute: (opts: unknown) => opts,
  createRoute: (opts: unknown) => opts,
  Link: ({ children, to, ...props }: any) => (
    <a href={typeof to === "string" ? to : "/"} {...props}>
      {children}
    </a>
  ),
  useRouter: () => ({ navigate: navigateMock }),
}));

vi.mock("../../lib/autocomplete", () => ({
  fetchAutocompleteSuggestions: vi.fn(async (q: string) =>
    Array.from({ length: 7 }, (_, i) => `${q} suggestion ${i + 1}`)
  ),
}));

describe("HomeComponent mobile keyboard search suggestions", () => {
  beforeEach(() => {
    navigateMock.mockReset();
    useAppStore.setState({
      hasCompletedOnboarding: true,
      searchHistory: ["kyoto temples", "kyoto coffee", "kyoto gardens", "kyoto food"],
    });
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("compacts layout, scrolls into view, and bounds scrollable suggestions above mobile keyboard", async () => {
    const vvTarget = new EventTarget();
    const mockVisualViewport = Object.assign(vvTarget, {
      width: 390,
      height: 360,
      offsetTop: 0,
    });
    Object.defineProperty(window, "visualViewport", {
      configurable: true,
      value: mockVisualViewport,
    });
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 390 });
    Object.defineProperty(window, "innerHeight", { configurable: true, value: 360 });

    render(<HomeComponent />);

    const input = screen.getByPlaceholderText("Search the web");
    const main = screen.getByRole("main");

    // Simulate input position near top after focus compaction (bottom = 140px)
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      x: 16,
      y: 96,
      top: 96,
      bottom: 140,
      left: 16,
      right: 374,
      width: 358,
      height: 44,
      toJSON: () => {},
    });

    act(() => {
      fireEvent.focus(input);
      fireEvent.change(input, { target: { value: "kyoto" } });
    });

    await waitFor(() => {
      expect(main.className).toContain("justify-start");
      expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
    });

    const suggestionBtn = await screen.findByRole("button", {
      name: "kyoto suggestion 1",
    });
    const dropdown = suggestionBtn.parentElement as HTMLElement;
    expect(dropdown.className).toContain("overflow-y-auto");
    expect(dropdown.className).toContain("touch-pan-y");
    // Available space = 360 - 140 - 14 = 206px
    expect(dropdown.style.maxHeight).toBe("206px");

    fireEvent.click(suggestionBtn);
    expect(navigateMock).toHaveBeenCalledWith({
      to: "/search",
      search: { q: "kyoto suggestion 1", type: "search", scrape: false },
    });
  });
});
