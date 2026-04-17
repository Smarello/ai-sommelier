import type { CSSProperties } from "react";

type LogoProps = {
  iconSize?: number;
  textSize?: number;
  letterSpacing?: string;
  gap?: number;
  style?: CSSProperties;
};

export default function Logo({
  iconSize = 28,
  textSize = 13,
  letterSpacing = "0.32em",
  gap = 12,
  style,
}: LogoProps) {
  const svgWidth = iconSize;
  const svgHeight = Math.round((iconSize * 32) / 28);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap,
        ...style,
      }}
    >
      <svg
        width={svgWidth}
        height={svgHeight}
        viewBox="0 0 28 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ opacity: 0.75, flexShrink: 0 }}
        aria-hidden="true"
      >
        {/* stem */}
        <path
          d="M14 4 Q18 1 21 0"
          stroke="#C49843"
          strokeWidth="1.2"
          fill="none"
          strokeLinecap="round"
        />
        {/* leaf */}
        <path
          d="M14 4 Q20 3 21 9 Q16 12 14 9 Q12 12 7 9 Q8 3 14 4Z"
          stroke="#C49843"
          strokeWidth="0.8"
          fill="rgba(196,152,67,0.12)"
          strokeLinejoin="round"
        />
        {/* grape cluster */}
        <circle cx="14" cy="14" r="4" fill="#7A1E3F" opacity="0.7" />
        <circle cx="8" cy="20" r="4" fill="#7A1E3F" opacity="0.65" />
        <circle cx="20" cy="20" r="4" fill="#7A1E3F" opacity="0.65" />
        <circle cx="3" cy="26" r="3.5" fill="#5C1930" opacity="0.55" />
        <circle cx="14" cy="27" r="3.8" fill="#7A1E3F" opacity="0.65" />
        <circle cx="25" cy="26" r="3.5" fill="#5C1930" opacity="0.55" />
        {/* shine */}
        <circle cx="12.5" cy="12.5" r="1" fill="rgba(255,255,255,0.15)" />
        <circle cx="6.5" cy="18.5" r="0.9" fill="rgba(255,255,255,0.12)" />
      </svg>

      <div
        style={{
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: textSize,
          fontWeight: 400,
          letterSpacing,
          textTransform: "uppercase",
        }}
      >
        <span style={{ color: "#C49843" }}>Ai</span>
        <span style={{ color: "#9B8B72" }}>Sommelier</span>
      </div>
    </div>
  );
}
