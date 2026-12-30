import React from "react";

export interface OnboardingSvgProps {
  className?: string;
}

/** Custom sunrise-over-horizon emblem echoing `public/favicon.svg` with theme tokens. */
export const AriserHorizonMarkSvg: React.FC<OnboardingSvgProps> = ({ className = "w-7 h-7" }) => (
  <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
    <path d="M14 75 H86" stroke="rgb(var(--rgb-accent))" strokeWidth="8" strokeLinecap="round" />
    <path
      d="M25 75 A25 25 0 0 1 75 75"
      stroke="currentColor"
      strokeWidth="7.5"
      strokeLinecap="round"
    />
    <circle cx="50" cy="46" r="11" fill="rgb(var(--rgb-accent))" />
  </svg>
);

/** Bespoke vector artwork illustrating Multi-Mode Search Types (Web, Maps, Shop, Scrape). */
export const SearchTypesArtworkSvg: React.FC<OnboardingSvgProps> = ({ className = "w-full h-full" }) => (
  <svg viewBox="0 0 220 156" fill="none" className={className} aria-hidden="true">
    {/* Orbital connectors */}
    <path
      d="M52 46 Q110 20 168 46"
      stroke="rgb(var(--rgb-accent) / 0.4)"
      strokeWidth="1.5"
      strokeDasharray="4 4"
    />
    <path
      d="M52 110 Q110 136 168 110"
      stroke="rgb(var(--rgb-accent) / 0.4)"
      strokeWidth="1.5"
      strokeDasharray="4 4"
    />

    {/* Central Ariser Hub */}
    <circle cx="110" cy="78" r="24" fill="rgb(var(--rgb-accent) / 0.14)" stroke="rgb(var(--rgb-accent))" strokeWidth="2" />
    <path d="M97 87 H123" stroke="rgb(var(--rgb-accent))" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M101 87 A9 9 0 0 1 119 87" stroke="rgb(var(--rgb-text))" strokeWidth="3" strokeLinecap="round" />
    <circle cx="110" cy="71" r="4.2" fill="rgb(var(--rgb-accent))" />

    {/* Mode 1: Maps Pin (Top Left) */}
    <g transform="translate(26 24)">
      <rect width="50" height="36" rx="12" fill="rgb(var(--rgb-input-bg))" stroke="rgb(var(--rgb-border) / 0.8)" strokeWidth="1.5" />
      <path
        d="M25 10 C20.5 10 17 13.4 17 17.6 C17 22.8 25 28 25 28 C25 28 33 22.8 33 17.6 C33 13.4 29.5 10 25 10 Z"
        fill="rgb(var(--rgb-accent) / 0.25)"
        stroke="rgb(var(--rgb-accent))"
        strokeWidth="1.8"
      />
      <circle cx="25" cy="17.5" r="2.8" fill="rgb(var(--rgb-accent))" />
    </g>

    {/* Mode 2: Shopping Tag (Top Right) */}
    <g transform="translate(144 24)">
      <rect width="50" height="36" rx="12" fill="rgb(var(--rgb-input-bg))" stroke="rgb(var(--rgb-border) / 0.8)" strokeWidth="1.5" />
      <path
        d="M19 13 H26.5 L34 20.5 L26.5 28 L19 20.5 V13 Z"
        fill="rgb(var(--rgb-accent) / 0.2)"
        stroke="rgb(var(--rgb-accent))"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="23.5" cy="17.5" r="1.8" fill="rgb(var(--rgb-accent))" />
    </g>

    {/* Mode 3: Scholar Book (Bottom Left) */}
    <g transform="translate(26 96)">
      <rect width="50" height="36" rx="12" fill="rgb(var(--rgb-input-bg))" stroke="rgb(var(--rgb-border) / 0.8)" strokeWidth="1.5" />
      <path
        d="M15 16 L25 11.5 L35 16 L25 20.5 L15 16 Z"
        fill="rgb(var(--rgb-accent) / 0.25)"
        stroke="rgb(var(--rgb-accent))"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M19 18.5 V24 C19 25.8 31 25.8 31 24 V18.5" stroke="rgb(var(--rgb-accent))" strokeWidth="1.7" strokeLinecap="round" />
    </g>

    {/* Mode 4: Scrape Code Lens (Bottom Right) */}
    <g transform="translate(144 96)">
      <rect width="50" height="36" rx="12" fill="rgb(var(--rgb-input-bg))" stroke="rgb(var(--rgb-border) / 0.8)" strokeWidth="1.5" />
      <path d="M20 14 L15 18 L20 22" stroke="rgb(var(--rgb-accent))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M30 14 L35 18 L30 22" stroke="rgb(var(--rgb-accent))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M26.5 13 L23.5 23" stroke="rgb(var(--rgb-text) / 0.6)" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  </svg>
);

/** Transparent scattered vector glyphs for floating around the onboarding stage. */
export const ScatterSearchIconSvg: React.FC<OnboardingSvgProps> = ({ className = "w-16 h-16" }) => (
  <svg viewBox="0 0 84 84" fill="none" className={className} aria-hidden="true">
    <circle cx="38" cy="38" r="21" fill="rgb(var(--rgb-accent) / 0.14)" stroke="rgb(var(--rgb-accent))" strokeWidth="2.6" />
    <circle cx="38" cy="38" r="12" stroke="rgb(var(--rgb-text) / 0.45)" strokeWidth="1.6" strokeDasharray="3.5 3.5" />
    <path d="M53 53 L69 69" stroke="rgb(var(--rgb-accent))" strokeWidth="5" strokeLinecap="round" />
    <path d="M62 14 L64.5 20.5 L71 23 L64.5 25.5 L62 32 L59.5 25.5 L53 23 L59.5 20.5 Z" fill="rgb(var(--rgb-accent))" />
  </svg>
);

export const ScatterPhotoIconSvg: React.FC<OnboardingSvgProps> = ({ className = "w-16 h-16" }) => (
  <svg viewBox="0 0 84 84" fill="none" className={className} aria-hidden="true">
    <g transform="rotate(-8 42 42)">
      <rect x="14" y="18" width="52" height="44" rx="11" fill="rgb(var(--rgb-card-bg) / 0.6)" stroke="rgb(var(--rgb-text) / 0.35)" strokeWidth="2" />
    </g>
    <rect x="18" y="22" width="52" height="44" rx="11" fill="rgb(var(--rgb-accent) / 0.12)" stroke="rgb(var(--rgb-accent))" strokeWidth="2.4" />
    <path d="M22 57 L37 39 L48 51 L57 40 L67 57 Z" fill="rgb(var(--rgb-accent) / 0.45)" />
    <circle cx="33" cy="35" r="5" fill="rgb(var(--rgb-accent))" />
  </svg>
);

export const ScatterVideoIconSvg: React.FC<OnboardingSvgProps> = ({ className = "w-16 h-16" }) => (
  <svg viewBox="0 0 84 84" fill="none" className={className} aria-hidden="true">
    <rect x="10" y="20" width="64" height="44" rx="13" fill="rgb(var(--rgb-accent) / 0.14)" stroke="rgb(var(--rgb-accent))" strokeWidth="2.4" />
    <circle cx="42" cy="42" r="14" fill="rgb(var(--rgb-accent))" />
    <path d="M38 35.5 L49.5 42 L38 48.5 Z" fill="white" />
    <path d="M18 28 H24 M60 28 H66 M18 56 H24 M60 56 H66" stroke="rgb(var(--rgb-text) / 0.5)" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const ScatterNewsIconSvg: React.FC<OnboardingSvgProps> = ({ className = "w-16 h-16" }) => (
  <svg viewBox="0 0 84 84" fill="none" className={className} aria-hidden="true">
    <rect x="14" y="16" width="56" height="52" rx="12" fill="rgb(var(--rgb-accent) / 0.12)" stroke="rgb(var(--rgb-accent))" strokeWidth="2.4" />
    <circle cx="28" cy="29" r="4" fill="rgb(var(--rgb-accent))" />
    <path d="M37 29 H58" stroke="rgb(var(--rgb-text) / 0.65)" strokeWidth="3" strokeLinecap="round" />
    <rect x="24" y="39" width="18" height="16" rx="4" fill="rgb(var(--rgb-accent) / 0.35)" />
    <path d="M47 41 H59 M47 47 H57 M47 53 H55" stroke="rgb(var(--rgb-text) / 0.55)" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

export const ScatterModesIconSvg: React.FC<OnboardingSvgProps> = ({ className = "w-16 h-16" }) => (
  <svg viewBox="0 0 84 84" fill="none" className={className} aria-hidden="true">
    <circle cx="42" cy="42" r="24" stroke="rgb(var(--rgb-accent) / 0.4)" strokeWidth="1.8" strokeDasharray="4 4" />
    <circle cx="42" cy="42" r="10" fill="rgb(var(--rgb-accent))" />
    <circle cx="42" cy="16" r="6" fill="rgb(var(--rgb-input-bg))" stroke="rgb(var(--rgb-accent))" strokeWidth="2.2" />
    <circle cx="68" cy="42" r="6" fill="rgb(var(--rgb-input-bg))" stroke="rgb(var(--rgb-accent))" strokeWidth="2.2" />
    <circle cx="42" cy="68" r="6" fill="rgb(var(--rgb-input-bg))" stroke="rgb(var(--rgb-accent))" strokeWidth="2.2" />
    <circle cx="16" cy="42" r="6" fill="rgb(var(--rgb-input-bg))" stroke="rgb(var(--rgb-accent))" strokeWidth="2.2" />
  </svg>
);

export const ScatterPaletteIconSvg: React.FC<OnboardingSvgProps> = ({ className = "w-16 h-16" }) => (
  <svg viewBox="0 0 84 84" fill="none" className={className} aria-hidden="true">
    <path
      d="M42 14 C57 14 70 25.5 70 40 C70 50.5 62.5 55 54 55 H48 C45 55 43.5 57.5 45 60.5 C46.8 64.2 44.5 70 39 70 C24 70 14 57 14 42 C14 26.5 26.5 14 42 14 Z"
      fill="rgb(var(--rgb-accent) / 0.14)"
      stroke="rgb(var(--rgb-accent))"
      strokeWidth="2.4"
    />
    <circle cx="31" cy="35" r="4" fill="rgb(var(--rgb-accent))" />
    <circle cx="44" cy="28" r="4" fill="rgb(var(--rgb-text) / 0.65)" />
    <circle cx="55" cy="37" r="4" fill="rgb(var(--rgb-accent) / 0.65)" />
    <circle cx="29" cy="48" r="3.5" fill="rgb(var(--rgb-text) / 0.45)" />
  </svg>
);
