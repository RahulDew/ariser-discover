import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { GetStartedComponent } from "../get-started";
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

  it("walks across all 3 steps, plays walkthrough video, updates theme, and persists completion", () => {
    render(<GetStartedComponent />);

    expect(screen.getByText(/Discover the web/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /See How Search Works/i }));

    const demoVideo = screen.getByLabelText(/Ariser Discover search walkthrough demo/i);
    expect(demoVideo).toHaveAttribute("src", "/demo/ariser-search-demo.mp4");
    fireEvent.click(screen.getByRole("button", { name: /Pick Your Theme/i }));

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
});
