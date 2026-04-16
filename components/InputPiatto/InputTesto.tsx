"use client";

import type { ReactNode } from "react";

interface Props {
  value: string;
  onTestoChange: (testo: string) => void;
  rightAddon?: ReactNode;
  hasFile?: boolean;
}

export default function InputTesto({ value, onTestoChange, rightAddon, hasFile = false }: Props) {
  const label = hasFile ? "Aggiungi contesto" : "Descrivi il piatto";
  const placeholder = hasFile
    ? "Cottura, ingredienti principali, occasione…"
    : "Descrivi il tuo piatto… (es. risotto ai funghi porcini)";

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 8,
        }}
      >
        <p
          style={{
            fontSize: 10,
            fontWeight: 500,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "#9B8B72",
            margin: 0,
          }}
        >
          {label}
        </p>
        {rightAddon}
      </div>
      <textarea
        rows={3}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onTestoChange(e.target.value)}
        style={{
          width: "100%",
          background: "rgba(13,4,9,0.45)",
          border: "1px solid rgba(196,152,67,0.22)",
          borderRadius: 10,
          color: "#EDE0C4",
          fontFamily: "-apple-system, system-ui, sans-serif",
          fontSize: 15,
          lineHeight: 1.65,
          padding: "12px 16px",
          resize: "none",
          outline: "none",
          minHeight: 76,
          boxSizing: "border-box",
        }}
      />
    </div>
  );
}
