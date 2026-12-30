import { flushSync } from "react-dom";
import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { prefersReducedMotion } from "../lib/motion";

export interface ThemePalette {
  bg: string;
  text: string;
  accent: string;
  accentHover: string;
  cardBg: string;
  inputBg: string;
  borderColor: string;
  mutedText: string;
}

export interface ThemeConfig {
  id: string;
  name: string;
  description: string;
  fontFamily: string;
  uiFontFamily: string;
  light: ThemePalette;
  dark: ThemePalette;
}

export const THEMES: Record<string, ThemeConfig> = {
  apricot: {
    id: "apricot",
    name: "Apricot",
    description: "Warm cream + terracotta",
    fontFamily: "'Playfair Display', Georgia, serif",
    uiFontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    light: {
      bg: "#FDF8F2",
      text: "#27201D",
      accent: "#C14B2C",
      accentHover: "#A63D22",
      cardBg: "#F5ECE0",
      inputBg: "#FFFDF9",
      borderColor: "#E4D1BC",
      mutedText: "#6B5F59",
    },
    dark: {
      bg: "#120F0E",
      text: "#F5EFEA",
      accent: "#D96444",
      accentHover: "#E47A5C",
      cardBg: "#1C1715",
      inputBg: "#251E1B",
      borderColor: "#362B27",
      mutedText: "#A89D97",
    },
  },
  marina: {
    id: "marina",
    name: "Marina",
    description: "Misty sky + deep ocean",
    fontFamily: "'Outfit', sans-serif",
    uiFontFamily: "'Outfit', system-ui, sans-serif",
    light: {
      bg: "#F1F7F9",
      text: "#152A32",
      accent: "#186A88",
      accentHover: "#11536B",
      cardBg: "#E4EFF3",
      inputBg: "#FFFFFF",
      borderColor: "#C5DBE3",
      mutedText: "#526973",
    },
    dark: {
      bg: "#091116",
      text: "#ECF5F8",
      accent: "#298AA8",
      accentHover: "#3DA1BF",
      cardBg: "#111D24",
      inputBg: "#172630",
      borderColor: "#223642",
      mutedText: "#91A6B0",
    },
  },
  bloom: {
    id: "bloom",
    name: "Bloom",
    description: "Soft rose + berry ink",
    fontFamily: "'Fraunces', Georgia, serif",
    uiFontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    light: {
      bg: "#FDF3F6",
      text: "#361720",
      accent: "#B03558",
      accentHover: "#932847",
      cardBg: "#F6E4EA",
      inputBg: "#FFFFFF",
      borderColor: "#E5C1CD",
      mutedText: "#765660",
    },
    dark: {
      bg: "#140B0F",
      text: "#F9EFF3",
      accent: "#CF4E72",
      accentHover: "#DD6788",
      cardBg: "#1E1217",
      inputBg: "#27181E",
      borderColor: "#3B222B",
      mutedText: "#B2969F",
    },
  },
  honey: {
    id: "honey",
    name: "Honey",
    description: "Linen ivory + warm amber",
    fontFamily: "'Lora', Georgia, serif",
    uiFontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    light: {
      bg: "#FCF8EE",
      text: "#2F2207",
      accent: "#9E6506",
      accentHover: "#835204",
      cardBg: "#F4EAD1",
      inputBg: "#FFFDF7",
      borderColor: "#E2CF9D",
      mutedText: "#6E6044",
    },
    dark: {
      bg: "#120F0A",
      text: "#FAF5E8",
      accent: "#C47E0E",
      accentHover: "#D99220",
      cardBg: "#1C180F",
      inputBg: "#252014",
      borderColor: "#382F1B",
      mutedText: "#ABA18D",
    },
  },
  violet: {
    id: "violet",
    name: "Violet",
    description: "Lavender mist + indigo",
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    uiFontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    light: {
      bg: "#F5F2FC",
      text: "#231E36",
      accent: "#684DCE",
      accentHover: "#543BB5",
      cardBg: "#EAE4F6",
      inputBg: "#FFFFFF",
      borderColor: "#D2C9E7",
      mutedText: "#625C78",
    },
    dark: {
      bg: "#0D0B14",
      text: "#F2EFFA",
      accent: "#846EE0",
      accentHover: "#9985EA",
      cardBg: "#161322",
      inputBg: "#1E1A2E",
      borderColor: "#2D2744",
      mutedText: "#9F99B3",
    },
  },
  plum: {
    id: "plum",
    name: "Plum",
    description: "Porcelain + velvet plum",
    fontFamily: "'Cormorant Garamond', Georgia, serif",
    uiFontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    light: {
      bg: "#FAF3F7",
      text: "#33132A",
      accent: "#7D296B",
      accentHover: "#641D55",
      cardBg: "#F1E2EC",
      inputBg: "#FFFFFF",
      borderColor: "#DDC0D3",
      mutedText: "#75596D",
    },
    dark: {
      bg: "#120910",
      text: "#F7EEF4",
      accent: "#B85FA2",
      accentHover: "#C776B3",
      cardBg: "#1C1019",
      inputBg: "#261722",
      borderColor: "#382233",
      mutedText: "#AE9AA8",
    },
  },
  sage: {
    id: "sage",
    name: "Sage",
    description: "Soft moss + forest pine",
    fontFamily: "'Lora', Georgia, serif",
    uiFontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    light: {
      bg: "#F5F7F2",
      text: "#1F281A",
      accent: "#466335",
      accentHover: "#364E28",
      cardBg: "#E9EFE3",
      inputBg: "#FFFFFF",
      borderColor: "#CCDAC2",
      mutedText: "#596653",
    },
    dark: {
      bg: "#0C110B",
      text: "#F1F4EE",
      accent: "#638D4D",
      accentHover: "#76A160",
      cardBg: "#151C13",
      inputBg: "#1C2519",
      borderColor: "#2B3726",
      mutedText: "#95A290",
    },
  },
  rosewood: {
    id: "rosewood",
    name: "Rosewood",
    description: "Warm clay + burgundy",
    fontFamily: "'Playfair Display', Georgia, serif",
    uiFontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    light: {
      bg: "#FBF3F1",
      text: "#381919",
      accent: "#9B3B3B",
      accentHover: "#802D2D",
      cardBg: "#F3E4E0",
      inputBg: "#FFFFFF",
      borderColor: "#DFC1BA",
      mutedText: "#7A5E5E",
    },
    dark: {
      bg: "#130B0B",
      text: "#F7EEEE",
      accent: "#CB5E5E",
      accentHover: "#D87575",
      cardBg: "#1E1313",
      inputBg: "#271919",
      borderColor: "#3A2424",
      mutedText: "#AE9898",
    },
  },
};

export function hexToRgbTriplet(hex: string): string {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const parsed = Number.parseInt(full, 16);
  if (Number.isNaN(parsed)) return "0 0 0";
  const r = (parsed >> 16) & 255;
  const g = (parsed >> 8) & 255;
  const b = parsed & 255;
  return `${r} ${g} ${b}`;
}

export const applyThemeColors = (themeId: string, mode: "light" | "dark") => {
  const selectedTheme = THEMES[themeId] || THEMES.apricot;
  const palette = mode === "dark" ? selectedTheme.dark : selectedTheme.light;

  const root = document.documentElement;

  root.style.setProperty("--color-bg", palette.bg);
  root.style.setProperty("--color-text", palette.text);
  root.style.setProperty("--color-accent", palette.accent);
  root.style.setProperty("--color-accent-hover", palette.accentHover);
  root.style.setProperty("--color-card-bg", palette.cardBg);
  root.style.setProperty("--color-input-bg", palette.inputBg);
  root.style.setProperty("--color-border", palette.borderColor);
  root.style.setProperty("--color-muted-text", palette.mutedText);

  root.style.setProperty("--rgb-bg", hexToRgbTriplet(palette.bg));
  root.style.setProperty("--rgb-text", hexToRgbTriplet(palette.text));
  root.style.setProperty("--rgb-accent", hexToRgbTriplet(palette.accent));
  root.style.setProperty("--rgb-accent-hover", hexToRgbTriplet(palette.accentHover));
  root.style.setProperty("--rgb-card-bg", hexToRgbTriplet(palette.cardBg));
  root.style.setProperty("--rgb-input-bg", hexToRgbTriplet(palette.inputBg));
  root.style.setProperty("--rgb-border", hexToRgbTriplet(palette.borderColor));
  root.style.setProperty("--rgb-muted-text", hexToRgbTriplet(palette.mutedText));

  root.style.setProperty("--font-family-display", selectedTheme.fontFamily);
  root.style.setProperty("--font-family-ui", selectedTheme.uiFontFamily);
  root.style.setProperty("--font-family-theme", selectedTheme.fontFamily);

  if (mode === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }

  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute("content", palette.bg);
  }
};

let fallbackTransitionTimer: number | null = null;
let activeViewTransition: { skipTransition?: () => void } | null = null;

function getPersistStorage(): StateStorage {
  try {
    const ls = typeof window !== "undefined" ? window.localStorage : undefined;
    if (ls && typeof ls.getItem === "function" && typeof ls.setItem === "function") {
      return ls;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  const memory = new Map<string, string>();
  return {
    getItem: (name) => memory.get(name) ?? null,
    setItem: (name, value) => {
      memory.set(name, value);
    },
    removeItem: (name) => {
      memory.delete(name);
    },
  };
}

function runSynchronizedThemeChange(applyChange: () => void): void {
  if (typeof document === "undefined") {
    applyChange();
    return;
  }

  const root = document.documentElement;
  if (prefersReducedMotion()) {
    activeViewTransition?.skipTransition?.();
    activeViewTransition = null;
    applyChange();
    return;
  }

  const startViewTransition = (
    document as Document & {
      startViewTransition?: (cb: () => void) => {
        ready?: Promise<void>;
        finished: Promise<void>;
        skipTransition?: () => void;
      };
    }
  ).startViewTransition;

  if (typeof startViewTransition === "function" && !document.hidden) {
    activeViewTransition?.skipTransition?.();
    root.classList.add("theme-view-transitioning");
    try {
      const transition = startViewTransition.call(document, () => {
        try {
          flushSync(applyChange);
        } catch {
          applyChange();
        }
      });
      activeViewTransition = transition;
      const clearSnapshotGuard = () => {
        if (activeViewTransition === transition) {
          root.classList.remove("theme-view-transitioning");
        }
      };
      if (transition.ready) {
        transition.ready.catch(() => {}).finally(clearSnapshotGuard);
      }
      transition.finished
        .catch(() => {})
        .finally(() => {
          clearSnapshotGuard();
          if (activeViewTransition === transition) {
            activeViewTransition = null;
          }
        });
      return;
    } catch {
      activeViewTransition = null;
      root.classList.remove("theme-view-transitioning");
    }
  }

  if (fallbackTransitionTimer !== null) {
    window.clearTimeout(fallbackTransitionTimer);
  }
  root.classList.add("theme-fallback-switching");
  applyChange();
  fallbackTransitionTimer = window.setTimeout(() => {
    root.classList.remove("theme-fallback-switching");
    fallbackTransitionTimer = null;
  }, 240);
}

export interface AppState {
  themeId: string;
  mode: "light" | "dark";
  searchHistory: string[];
  hasCompletedOnboarding: boolean;
  themeCustomizeOpen: boolean;
  setThemeCustomizeOpen: (val: boolean) => void;
  setTheme: (themeId: string) => void;
  toggleMode: () => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  addToHistory: (query: string) => void;
  clearHistory: () => void;
  removeFromHistory: (query: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      themeId: "apricot",
      mode: "light",
      searchHistory: [],
      hasCompletedOnboarding: false,
      themeCustomizeOpen: false,
      setThemeCustomizeOpen: (val) => set({ themeCustomizeOpen: val }),
      completeOnboarding: () => set({ hasCompletedOnboarding: true }),
      resetOnboarding: () => set({ hasCompletedOnboarding: false }),

      setTheme: (themeId) => {
        const mode = get().mode;
        runSynchronizedThemeChange(() => {
          set({ themeId });
          applyThemeColors(themeId, mode);
        });
      },

      toggleMode: () => {
        const currentMode = get().mode;
        const nextMode = currentMode === "light" ? "dark" : "light";
        const themeId = get().themeId;

        runSynchronizedThemeChange(() => {
          set({ mode: nextMode });
          applyThemeColors(themeId, nextMode);
        });
      },

      addToHistory: (query) => {
        if (!query || query.trim() === "") return;

        const cleanQuery = query.trim();
        const currentHistory = get().searchHistory;

        const filteredHistory = currentHistory.filter((item) => item !== cleanQuery);
        const newHistory = [cleanQuery, ...filteredHistory].slice(0, 20);

        set({ searchHistory: newHistory });
      },

      clearHistory: () => set({ searchHistory: [] }),

      removeFromHistory: (query) => {
        const currentHistory = get().searchHistory;
        set({ searchHistory: currentHistory.filter((item) => item !== query) });
      },
    }),
    {
      name: "ariser-discover-store",
      storage: createJSONStorage(getPersistStorage),
      partialize: (state) => ({
        themeId: state.themeId,
        mode: state.mode,
        searchHistory: state.searchHistory,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyThemeColors(state.themeId, state.mode);
        }
      },
    }
  )
);
