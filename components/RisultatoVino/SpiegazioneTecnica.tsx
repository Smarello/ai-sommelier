"use client";

import { useState } from "react";

type Props = {
  spiegazione: string;
};

export default function SpiegazioneTecnica({ spiegazione }: Props) {
  const [aperto, setAperto] = useState(false);

  return (
    <div style={{ borderTop: "1px solid rgba(196,152,67,0.18)", marginBottom: 32 }}>
      <button
        type="button"
        onClick={() => setAperto(!aperto)}
        aria-expanded={aperto}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          padding: "16px 0",
          background: "none",
          border: "none",
          color: "#C49843",
          fontSize: 11,
          fontWeight: 500,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          textAlign: "left",
          cursor: "pointer",
        }}
      >
        Approfondimento tecnico
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          style={{
            transition: "transform 0.3s",
            transform: aperto ? "rotate(180deg)" : "rotate(0deg)",
            flexShrink: 0,
          }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {aperto && (
        <p
          style={{
            fontSize: 14,
            lineHeight: 1.8,
            color: "#9B8B72",
            paddingBottom: 20,
            margin: 0,
          }}
        >
          {spiegazione}
        </p>
      )}
    </div>
  );
}
