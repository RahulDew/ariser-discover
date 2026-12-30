import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { applyThemeColors, hexToRgbTriplet, THEMES, useAppStore } from "../useAppStore";

describe("theme RGB tokens and font pairing", () => {
  type StartVTDoc = Document & {
    startViewTransition?: (cb: () => void) => {
      ready?: Promise<void>;
      finished: Promise<void>;
      skipTransition?: () => void;
    };
  };
  const docWithVT = document as StartVTDoc;
  const originalStartVT = docWithVT.startViewTransition;

  beforeEach(() => {
    vi.useFakeTimers();
    document.documentElement.removeAttribute("style");
    document.documentElement.className = "";
    useAppStore.setState({ themeId: "apricot", mode: "light" });
  });

  afterEach(() => {
    vi.useRealTimers();
    if (originalStartVT === undefined) {
      Reflect.deleteProperty(docWithVT, "startViewTransition");
    } else {
      Object.defineProperty(docWithVT, "startViewTransition", {
        value: originalStartVT,
        configurable: true,
        writable: true,
      });
    }
  });

  it("converts hex colors to space-separated RGB triplets", () => {
    expect(hexToRgbTriplet("#FDF6EC")).toBe("253 246 236");
    expect(hexToRgbTriplet("#0B1317")).toBe("11 19 23");
    expect(hexToRgbTriplet("#fff")).toBe("255 255 255");
  });

  it("applies valid hex, RGB, and display/UI font tokens for every theme in light and dark modes", () => {
    const rgbPattern = /^\d{1,3} \d{1,3} \d{1,3}$/;

    for (const theme of Object.values(THEMES)) {
      for (const mode of ["light", "dark"] as const) {
        applyThemeColors(theme.id, mode);
        const style = document.documentElement.style;

        expect(style.getPropertyValue("--rgb-bg")).toMatch(rgbPattern);
        expect(style.getPropertyValue("--rgb-text")).toMatch(rgbPattern);
        expect(style.getPropertyValue("--rgb-accent")).toMatch(rgbPattern);
        expect(style.getPropertyValue("--rgb-card-bg")).toMatch(rgbPattern);
        expect(style.getPropertyValue("--rgb-input-bg")).toMatch(rgbPattern);
        expect(style.getPropertyValue("--rgb-border")).toMatch(rgbPattern);
        expect(style.getPropertyValue("--rgb-muted-text")).toMatch(rgbPattern);
        expect(style.getPropertyValue("--font-family-display")).toBe(theme.fontFamily);
        expect(style.getPropertyValue("--font-family-ui")).toBe(theme.uiFontFamily);
        expect(document.documentElement.classList.contains("dark")).toBe(mode === "dark");
      }
    }
  });

  it("synchronizes theme mode switching via View Transitions when available and falls back cleanly", async () => {
    const startViewTransition = vi.fn((cb: () => void) => {
      cb();
      return { ready: Promise.resolve(), finished: Promise.resolve(), skipTransition: vi.fn() };
    });
    Object.defineProperty(docWithVT, "startViewTransition", {
      value: startViewTransition,
      configurable: true,
      writable: true,
    });

    useAppStore.getState().toggleMode();
    expect(startViewTransition).toHaveBeenCalledTimes(1);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    await Promise.resolve();
    await Promise.resolve();
    expect(document.documentElement.classList.contains("theme-view-transitioning")).toBe(false);

    Reflect.deleteProperty(docWithVT, "startViewTransition");
    useAppStore.getState().setTheme("marina");
    expect(document.documentElement.classList.contains("theme-fallback-switching")).toBe(true);
    vi.advanceTimersByTime(250);
    expect(document.documentElement.classList.contains("theme-fallback-switching")).toBe(false);
  });

  it("maintains WCAG AA+ text, muted, and accent contrast across all 16 palettes", () => {
    const relLum = (hex: string) => {
      const clean = hex.replace("#", "");
      const [r, g, b] = [0, 2, 4].map((i) => {
        const v = Number.parseInt(clean.slice(i, i + 2), 16) / 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (a: string, b: string) => {
      const la = relLum(a);
      const lb = relLum(b);
      return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
    };

    for (const theme of Object.values(THEMES)) {
      for (const mode of ["light", "dark"] as const) {
        const p = theme[mode];
        expect(contrast(p.text, p.bg)).toBeGreaterThanOrEqual(12);
        expect(contrast(p.mutedText, p.bg)).toBeGreaterThanOrEqual(5);
        expect(contrast(p.accent, p.bg)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("tracks onboarding completion and reset cleanly in persisted state", () => {
    useAppStore.getState().resetOnboarding();
    expect(useAppStore.getState().hasCompletedOnboarding).toBe(false);
    useAppStore.getState().completeOnboarding();
    expect(useAppStore.getState().hasCompletedOnboarding).toBe(true);
  });
});
