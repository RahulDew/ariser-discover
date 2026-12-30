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
    description: "Cream + terracotta",
    fontFamily: "'Playfair Display', Georgia, serif",
    uiFontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    light: {
      bg: "#FDF6EC",
      text: "#2E2724",
      accent: "#D66240",
      accentHover: "#B85031",
      cardBg: "#F7EBDA",
      inputBg: "#FFFDF9",
      borderColor: "#E8D5BE",
      mutedText: "#756A64",
    },
    dark: {
      bg: "#181310",
      text: "#F5ECE8",
      accent: "#E27E5C",
      accentHover: "#EA9679",
      cardBg: "#231B17",
      inputBg: "#2A211C",
      borderColor: "#3A2D26",
      mutedText: "#ACA09A",
    },
  },
  marina: {
    id: "marina",
    name: "Marina",
    description: "Misty white + deep aqua",
    fontFamily: "'Outfit', sans-serif",
    uiFontFamily: "'Outfit', system-ui, sans-serif",
    light: {
      bg: "#EEF6F8",
      text: "#1A2F37",
      accent: "#1F6E8C",
      accentHover: "#15526A",
      cardBg: "#E2EFF3",
      inputBg: "#FFFFFF",
      borderColor: "#C7DCE3",
      mutedText: "#5B7079",
    },
    dark: {
      bg: "#0B1317",
      text: "#ECF4F6",
      accent: "#3D9CB9",
      accentHover: "#55B4D1",
      cardBg: "#121E24",
      inputBg: "#17262E",
      borderColor: "#243742",
      mutedText: "#93A6AE",
    },
  },
  bloom: {
    id: "bloom",
    name: "Bloom",
    description: "Blush + magenta",
    fontFamily: "'Syne', sans-serif",
    uiFontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    light: {
      bg: "#FCF0F4",
      text: "#3F1B24",
      accent: "#B83B5E",
      accentHover: "#992E4C",
      cardBg: "#F6E2E8",
      inputBg: "#FFFFFF",
      borderColor: "#E8C3CE",
      mutedText: "#7D5B64",
    },
    dark: {
      bg: "#190A0E",
      text: "#FAEFF2",
      accent: "#D95B7E",
      accentHover: "#E57B9A",
      cardBg: "#241117",
      inputBg: "#2C161D",
      borderColor: "#3F212B",
      mutedText: "#B4979F",
    },
  },
  honey: {
    id: "honey",
    name: "Honey",
    description: "Warm cream + amber",
    fontFamily: "'Lora', Georgia, serif",
    uiFontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    light: {
      bg: "#FDF8E7",
      text: "#332505",
      accent: "#B0760C",
      accentHover: "#936005",
      cardBg: "#F7EBC6",
      inputBg: "#FFFDF7",
      borderColor: "#E5D29A",
      mutedText: "#736548",
    },
    dark: {
      bg: "#141006",
      text: "#FAF6EB",
      accent: "#E09F20",
      accentHover: "#EDB33C",
      cardBg: "#1F1A0B",
      inputBg: "#28210F",
      borderColor: "#392F16",
      mutedText: "#ABA38F",
    },
  },
  violet: {
    id: "violet",
    name: "Violet",
    description: "Lavender + cool purple",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    uiFontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    light: {
      bg: "#F3F0FA",
      text: "#28233C",
      accent: "#6F55D3",
      accentHover: "#5B44B5",
      cardBg: "#EAE4F6",
      inputBg: "#FFFFFF",
      borderColor: "#D4CBE8",
      mutedText: "#68627E",
    },
    dark: {
      bg: "#0E0B16",
      text: "#F1EFF7",
      accent: "#9681EC",
      accentHover: "#AB99F1",
      cardBg: "#171324",
      inputBg: "#1E1930",
      borderColor: "#2D2545",
      mutedText: "#9E98B0",
    },
  },
  plum: {
    id: "plum",
    name: "Plum",
    description: "Cream + deep warm purple",
    fontFamily: "'Cormorant Garamond', Georgia, serif",
    uiFontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    light: {
      bg: "#FAF0F5",
      text: "#37132D",
      accent: "#7B2869",
      accentHover: "#621C52",
      cardBg: "#F2E0EB",
      inputBg: "#FFFFFF",
      borderColor: "#DFC0D4",
      mutedText: "#795D71",
    },
    dark: {
      bg: "#12060E",
      text: "#F7EDF4",
      accent: "#A55592",
      accentHover: "#BA73A9",
      cardBg: "#1C0E18",
      inputBg: "#251420",
      borderColor: "#382131",
      mutedText: "#AD9AA8",
    },
  },
  sage: {
    id: "sage",
    name: "Sage",
    description: "Soft green + muted forest",
    fontFamily: "'Lora', Georgia, serif",
    uiFontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    light: {
      bg: "#F4F6F0",
      text: "#232B1E",
      accent: "#4B653A",
      accentHover: "#3B512E",
      cardBg: "#E8EFE2",
      inputBg: "#FFFFFF",
      borderColor: "#CEDAC5",
      mutedText: "#5E6959",
    },
    dark: {
      bg: "#0E120B",
      text: "#F2F4F0",
      accent: "#72935E",
      accentHover: "#88A775",
      cardBg: "#171D13",
      inputBg: "#1E2619",
      borderColor: "#2C3725",
      mutedText: "#97A292",
    },
  },
  rosewood: {
    id: "rosewood",
    name: "Rosewood",
    description: "Pink-beige + dusty burgundy",
    fontFamily: "'Playfair Display', Georgia, serif",
    uiFontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    light: {
      bg: "#FAF0EE",
      text: "#3D1B1B",
      accent: "#9C3D3D",
      accentHover: "#812F2F",
      cardBg: "#F3E2DD",
      inputBg: "#FFFFFF",
      borderColor: "#E0C0B8",
      mutedText: "#806363",
    },
    dark: {
      bg: "#140909",
      text: "#F7EDED",
      accent: "#C46262",
      accentHover: "#D17F7F",
      cardBg: "#201111",
      inputBg: "#291717",
      borderColor: "#3C2323",
      mutedText: "#B09A9A",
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
  themeCustomizeOpen: boolean;
  setThemeCustomizeOpen: (val: boolean) => void;
  setTheme: (themeId: string) => void;
  toggleMode: () => void;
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
      themeCustomizeOpen: false,
      setThemeCustomizeOpen: (val) => set({ themeCustomizeOpen: val }),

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
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyThemeColors(state.themeId, state.mode);
        }
      },
    }
  )
);
