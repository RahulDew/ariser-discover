import { describe, it, expect, beforeEach } from "vitest";
import { applyThemeColors, hexToRgbTriplet, THEMES } from "../useAppStore";

describe("theme RGB tokens and font pairing", () => {
  beforeEach(() => {
    document.documentElement.removeAttribute("style");
    document.documentElement.className = "";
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
});
