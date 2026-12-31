import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { HomeComponent } from "../index";
import { useAppStore } from "../../store/useAppStore";

const navigateMock = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  createRootRoute: (opts: unknown) => opts,
  createRoute: (opts: unknown) => opts,
  Link: ({
    children,
    to,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { to?: string }) => (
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
  const originalScrollIntoView = Element.prototype.scrollIntoView;
  const originalInnerWidth = Object.getOwnPropertyDescriptor(window, "innerWidth");
  const originalInnerHeight = Object.getOwnPropertyDescriptor(window, "innerHeight");
  const originalVisualViewport = Object.getOwnPropertyDescriptor(window, "visualViewport");
  const initialStoreState = useAppStore.getState();

  beforeEach(() => {
    navigateMock.mockReset();
    useAppStore.setState({
      ...initialStoreState,
      hasCompletedOnboarding: true,
      searchHistory: ["kyoto temples", "kyoto coffee", "kyoto gardens", "kyoto food"],
    });
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Element.prototype.scrollIntoView = originalScrollIntoView;
    if (originalInnerWidth) Object.defineProperty(window, "innerWidth", originalInnerWidth);
    if (originalInnerHeight) Object.defineProperty(window, "innerHeight", originalInnerHeight);
    if (originalVisualViewport) {
      Object.defineProperty(window, "visualViewport", originalVisualViewport);
    }
    useAppStore.setState(initialStoreState, true);
  });

  it("compacts layout, scrolls into view, updates height on visualViewport resize, and navigates on suggestion click", async () => {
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

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "kyoto" } });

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
    expect(dropdown.style.maxHeight).toBe("208px");

    // Simulate landscape phone height or deeper virtual keyboard shrinking visualViewport
    act(() => {
      mockVisualViewport.height = 300;
      vvTarget.dispatchEvent(new Event("resize"));
    });
    await waitFor(() => {
      expect(dropdown.style.maxHeight).toBe("148px");
    });

    fireEvent.click(suggestionBtn);
    expect(navigateMock).toHaveBeenCalledWith({
      to: "/search",
      search: { q: "kyoto suggestion 1", type: "search", scrape: false },
    });
  });

  it("dismisses focus and dropdown cleanly when Escape is pressed from a suggestion item", async () => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 844 });
    Object.defineProperty(window, "innerHeight", { configurable: true, value: 390 });

    render(<HomeComponent />);
    const input = screen.getByPlaceholderText("Search the web");
    const main = screen.getByRole("main");

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "kyoto" } });

    await waitFor(() => {
      expect(main.className).toContain("justify-start");
    });

    const suggestionBtn = await screen.findByRole("button", { name: "kyoto suggestion 1" });
    fireEvent.keyDown(suggestionBtn, { key: "Escape" });

    await waitFor(() => {
      expect(screen.queryByRole("button", { name: "kyoto suggestion 1" })).not.toBeInTheDocument();
      expect(main.className).toContain("justify-center");
    });
  });
});
