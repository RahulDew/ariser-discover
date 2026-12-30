import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ThemeSwitcher } from "../ThemeSwitcher";
import { useAppStore } from "../../store/useAppStore";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { to?: string }) => (
    <a href={typeof to === "string" ? to : "#"} {...rest}>
      {children}
    </a>
  ),
}));

describe("ThemeSwitcher", () => {
  beforeEach(() => {
    useAppStore.setState({ themeId: "apricot", mode: "light" });
  });

  it("opens inline palette popover, switches themes immediately, and closes on Escape", async () => {
    render(<ThemeSwitcher showThemeName />);

    const pickerTrigger = screen.getByRole("button", { name: /Choose color theme \(Apricot\)/i });
    fireEvent.click(pickerTrigger);

    const dialog = screen.getByRole("dialog", { name: /Theme Switcher/i });
    expect(dialog).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Marina/i }));
    expect(useAppStore.getState().themeId).toBe("marina");
    expect(screen.getByRole("button", { name: /Choose color theme \(Marina\)/i })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: /Theme Switcher/i })).not.toBeInTheDocument();
    });
  });

  it("toggles Light and Dark mode directly from the capsule button", () => {
    render(<ThemeSwitcher compact />);

    fireEvent.click(screen.getByRole("button", { name: /Switch to dark theme/i }));
    expect(useAppStore.getState().mode).toBe("dark");
    expect(screen.getByRole("button", { name: /Switch to light theme/i })).toBeInTheDocument();
  });
});
