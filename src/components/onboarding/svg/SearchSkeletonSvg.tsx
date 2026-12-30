import React from "react";

export interface SearchSkeletonZone {
  id: string;
  label: string;
  detail: string;
}

export const SKELETON_ZONES: Record<string, SearchSkeletonZone> = {
  tabs: {
    id: "tabs",
    label: "8 Search Modes & Filters",
    detail: "Switch seamlessly between Web, Images, News, Videos, Maps, Places, Shopping, and Scholar.",
  },
  highlights: {
    id: "highlights",
    label: "Top Highlights & Citations",
    detail: "Immediate curated takeaways backed by clickable site favicons right at the top.",
  },
  results: {
    id: "results",
    label: "Clean Organic Results",
    detail: "Readable snippets with verified source favicons and same-tab links.",
  },
  sidebar: {
    id: "sidebar",
    label: "People Also Ask & Quick Facts",
    detail: "Clickable follow-up questions paired with structured entity attributes.",
  },
  dock: {
    id: "dock",
    label: "Floating Bottom Command Dock",
    detail: "Anchored at the bottom for instant follow-up queries — press / anytime.",
  },
};

interface SearchSkeletonSvgProps {
  activeZone: string | null;
  onZoneEnter?: (zone: string) => void;
  onZoneLeave?: () => void;
}

export const SearchSkeletonSvg: React.FC<SearchSkeletonSvgProps> = ({
  activeZone,
  onZoneEnter,
  onZoneLeave,
}) => {
  const zoneStyle = (id: string): React.CSSProperties => ({
    opacity: activeZone && activeZone !== id ? 0.4 : 1,
    transform: activeZone === id ? "scale(1.015)" : "scale(1)",
    transformBox: "fill-box",
    transformOrigin: "center",
    transition:
      "opacity 380ms cubic-bezier(0.22, 1, 0.36, 1), transform 380ms cubic-bezier(0.22, 1, 0.36, 1)",
  });

  const strokeTransition: React.CSSProperties = {
    transition: "stroke 340ms cubic-bezier(0.22, 1, 0.36, 1)",
  };

  const zoneHandlers = (id: string) => ({
    tabIndex: 0,
    role: "button" as const,
    "aria-label": SKELETON_ZONES[id]?.label || id,
    onMouseEnter: () => onZoneEnter?.(id),
    onClick: () => onZoneEnter?.(id),
    onFocus: () => onZoneEnter?.(id),
    onBlur: () => onZoneLeave?.(),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onZoneEnter?.(id);
      }
    },
    className: "cursor-pointer focus:outline-none",
  });

  return (
    <svg
      viewBox="0 0 800 468"
      fill="none"
      role="img"
      aria-label="Architectural skeleton of the Ariser Discover search workspace"
      onMouseLeave={onZoneLeave}
      className="w-full h-auto drop-shadow-[0_22px_50px_rgba(0,0,0,0.16)] select-none"
    >
      {/* Outer Workspace Canvas */}
      <rect
        x="1"
        y="1"
        width="798"
        height="466"
        rx="20"
        fill="rgb(var(--rgb-bg))"
        stroke="rgb(var(--rgb-border) / 0.75)"
        strokeWidth="1.5"
      />

      {/* Zone: Top Header */}
      <g data-skel="header">
        <path d="M1 42 H799" stroke="rgb(var(--rgb-border) / 0.45)" strokeWidth="1" />
        <path d="M30 21 H40 M34 17 L30 21 L34 25" stroke="rgb(var(--rgb-muted-text))" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="52" y="16" width="84" height="10" rx="5" fill="rgb(var(--rgb-text) / 0.7)" />
        <rect x="708" y="10" width="66" height="22" rx="11" fill="rgb(var(--rgb-card-bg))" stroke="rgb(var(--rgb-border) / 0.7)" strokeWidth="1" />
        <circle cx="722" cy="21" r="6" fill="rgb(var(--rgb-accent))" />
        <circle cx="758" cy="21" r="6" fill="rgb(var(--rgb-accent) / 0.25)" />
      </g>

      {/* Zone: Tabs & Time Filters (decoupled hover wrapper + continuous hit target) */}
      <g data-skel="tabs">
        <g style={zoneStyle("tabs")} {...zoneHandlers("tabs")}>
          <rect x="20" y="42" width="760" height="44" fill="transparent" />
          <rect x="28" y="54" width="42" height="20" rx="10" fill="rgb(var(--rgb-accent))" />
          <rect x="38" y="61.5" width="22" height="5" rx="2.5" fill="white" />
          {[78, 128, 176, 226, 272, 322, 376].map((x, idx) => (
            <rect
              key={x}
              x={x}
              y="60"
              width={idx % 2 === 0 ? 38 : 34}
              height="8"
              rx="4"
              fill="rgb(var(--rgb-text) / 0.22)"
            />
          ))}
          <rect x="536" y="54" width="48" height="20" rx="10" fill="rgb(var(--rgb-accent) / 0.14)" stroke="rgb(var(--rgb-accent) / 0.45)" strokeWidth="1" />
          {[594, 634, 674, 718].map((x) => (
            <rect key={x} x={x} y="60" width="28" height="8" rx="4" fill="rgb(var(--rgb-text) / 0.16)" />
          ))}
        </g>
      </g>

      {/* Zone: Top Highlights Card */}
      <g data-skel="highlights">
        <g style={zoneStyle("highlights")} {...zoneHandlers("highlights")}>
          <rect x="20" y="86" width="474" height="126" fill="transparent" />
          <rect
            x="28"
            y="92"
            width="454"
            height="112"
            rx="14"
            fill="rgb(var(--rgb-accent) / 0.08)"
            stroke={activeZone === "highlights" ? "rgb(var(--rgb-accent) / 0.75)" : "rgb(var(--rgb-accent) / 0.35)"}
            strokeWidth="1.2"
            style={strokeTransition}
          />
          <circle cx="48" cy="110" r="3.5" fill="rgb(var(--rgb-accent))" />
          <rect x="58" y="107.5" width="76" height="5" rx="2.5" fill="rgb(var(--rgb-accent) / 0.85)" />
          <rect x="44" y="124" width="406" height="7" rx="3.5" fill="rgb(var(--rgb-text) / 0.55)" />
          <rect x="44" y="138" width="380" height="7" rx="3.5" fill="rgb(var(--rgb-text) / 0.42)" />
          <rect x="44" y="152" width="290" height="6" rx="3" fill="rgb(var(--rgb-text) / 0.28)" />

          {[44, 114, 178].map((x, idx) => (
            <g key={x}>
              <rect x={x} y="172" width={idx === 1 ? 56 : 62} height="18" rx="9" fill="rgb(var(--rgb-input-bg))" stroke="rgb(var(--rgb-border) / 0.6)" strokeWidth="1" />
              <circle cx={x + 11} cy="181" r="4" fill={idx === 0 ? "rgb(var(--rgb-text) / 0.5)" : "rgb(var(--rgb-accent))"} />
              <rect x={x + 20} y="179" width="28" height="4" rx="2" fill="rgb(var(--rgb-text) / 0.45)" />
            </g>
          ))}
        </g>
      </g>

      {/* Zone: Organic Web Results */}
      <g data-skel="results">
        <g style={zoneStyle("results")} {...zoneHandlers("results")}>
          <rect x="20" y="212" width="474" height="236" fill="transparent" />
          {[222, 300, 378].map((y, idx) => (
            <g key={y}>
              {idx > 0 && <path d={`M36 ${y - 10} H474`} stroke="rgb(var(--rgb-border) / 0.4)" strokeWidth="1" />}
              <circle cx="44" cy={y + 6} r="6" fill={idx === 0 ? "rgb(var(--rgb-text) / 0.35)" : "rgb(var(--rgb-accent) / 0.75)"} />
              <rect x="57" y={y + 3.5} width="128" height="5" rx="2.5" fill="rgb(var(--rgb-muted-text) / 0.55)" />
              <rect x="36" y={y + 18} width={150 + idx * 24} height="9" rx="4.5" fill="rgb(var(--rgb-accent) / 0.85)" />
              <rect x="36" y={y + 34} width="420" height="5.5" rx="2.75" fill="rgb(var(--rgb-text) / 0.32)" />
              <rect x="36" y={y + 45} width="330" height="5.5" rx="2.75" fill="rgb(var(--rgb-text) / 0.22)" />
              {idx === 0 && (
                <rect x="36" y={y + 56} width="64" height="12" rx="6" fill="rgb(var(--rgb-accent) / 0.14)" />
              )}
            </g>
          ))}
        </g>
      </g>

      {/* Zone: Right Sidebar (People Also Ask + Quick Facts) */}
      <g data-skel="sidebar">
        <g style={zoneStyle("sidebar")} {...zoneHandlers("sidebar")}>
          <rect x="494" y="86" width="290" height="354" fill="transparent" />
          <rect x="506" y="92" width="68" height="5" rx="2.5" fill="rgb(var(--rgb-muted-text) / 0.5)" />
          <rect
            x="504"
            y="104"
            width="268"
            height="114"
            rx="14"
            fill="rgb(var(--rgb-card-bg) / 0.65)"
            stroke={activeZone === "sidebar" ? "rgb(var(--rgb-accent) / 0.65)" : "rgb(var(--rgb-border) / 0.65)"}
            strokeWidth="1"
            style={strokeTransition}
          />
          {[122, 148, 174, 200].map((y, idx) => (
            <g key={y}>
              {idx > 0 && <path d={`M516 ${y - 9} H760`} stroke="rgb(var(--rgb-border) / 0.45)" strokeWidth="1" />}
              <rect x="518" y={y} width={140 + (idx % 2) * 44} height="6" rx="3" fill="rgb(var(--rgb-text) / 0.42)" />
              <path d={`M750 ${y} L754 ${y + 3} L750 ${y + 6}`} stroke="rgb(var(--rgb-muted-text))" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ))}

          <rect x="506" y="232" width="56" height="5" rx="2.5" fill="rgb(var(--rgb-muted-text) / 0.5)" />
          <rect
            x="504"
            y="244"
            width="268"
            height="184"
            rx="14"
            fill="rgb(var(--rgb-card-bg) / 0.72)"
            stroke={activeZone === "sidebar" ? "rgb(var(--rgb-accent) / 0.65)" : "rgb(var(--rgb-border) / 0.65)"}
            strokeWidth="1"
            style={strokeTransition}
          />
          <rect x="520" y="260" width="26" height="26" rx="8" fill="rgb(var(--rgb-accent) / 0.18)" stroke="rgb(var(--rgb-accent) / 0.35)" strokeWidth="1" />
          <rect x="556" y="267" width="88" height="9" rx="4.5" fill="rgb(var(--rgb-text) / 0.75)" />
          <rect x="520" y="294" width="116" height="13" rx="6.5" fill="rgb(var(--rgb-accent) / 0.18)" />
          <path d="M504 318 H772" stroke="rgb(var(--rgb-border) / 0.45)" strokeWidth="1" />
          {[332, 352, 372, 392, 410].map((y, idx) => (
            <g key={y}>
              <rect x="520" y={y} width={52 + (idx % 2) * 16} height="5" rx="2.5" fill="rgb(var(--rgb-muted-text) / 0.55)" />
              <rect x="656" y={y} width={100 - idx * 6} height="5.5" rx="2.75" fill="rgb(var(--rgb-text) / 0.45)" />
            </g>
          ))}
        </g>
      </g>

      {/* Zone: Bottom Floating Command Dock */}
      <g data-skel="dock">
        <g style={zoneStyle("dock")} {...zoneHandlers("dock")}>
          <rect x="188" y="396" width="424" height="62" fill="transparent" />
          <rect
            x="196"
            y="404"
            width="408"
            height="46"
            rx="23"
            fill="rgb(var(--rgb-input-bg))"
            stroke="rgb(var(--rgb-accent) / 0.8)"
            strokeWidth="2"
          />
          <circle cx="222" cy="427" r="6.5" stroke="rgb(var(--rgb-accent))" strokeWidth="1.8" />
          <path d="M227 432 L231 436" stroke="rgb(var(--rgb-accent))" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="242" y="423" width="84" height="8" rx="4" fill="rgb(var(--rgb-text) / 0.65)" />
          <rect x="448" y="413" width="104" height="28" rx="14" fill="rgb(var(--rgb-card-bg))" stroke="rgb(var(--rgb-border) / 0.6)" strokeWidth="1" />
          <rect x="452" y="416" width="50" height="22" rx="11" fill="rgb(var(--rgb-accent))" />
          <circle cx="578" cy="427" r="15" fill="rgb(var(--rgb-accent))" />
          <circle cx="577" cy="426" r="4.5" stroke="white" strokeWidth="1.6" />
          <path d="M580.5 429.5 L583.5 432.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
};
