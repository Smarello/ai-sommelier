type CardTipoVinoProps = {
  tipo_vino: string;
  sottotitolo?: string;
};

function WineGlassSvg() {
  return (
    <svg
      width="36"
      height="60"
      viewBox="0 0 36 60"
      fill="none"
      style={{ display: "block", margin: "8px 0", opacity: 0.45 }}
    >
      <path
        d="M18 6 C9 6 3 16 3 24 C3 31 8 37 15 40 L13 52 L7 54 L29 54 L23 52 L21 40 C28 37 33 31 33 24 C33 16 27 6 18 6Z"
        stroke="rgba(196,152,67,0.6)"
        strokeWidth="1"
        fill="none"
      />
      <path
        d="M4 27 C6 32 11 35 18 35 C25 35 30 32 32 27 L33 24 Q33 16 18 6 Q3 16 3 24 Z"
        fill="rgba(92,25,48,0.22)"
      />
      <path
        d="M5 22 Q6 18 10 15"
        stroke="rgba(255,255,255,0.07)"
        strokeWidth="0.8"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export default function CardTipoVino({ tipo_vino, sottotitolo }: CardTipoVinoProps) {
  return (
    <div style={{ marginBottom: 32 }}>
      <p
        style={{
          fontSize: 10,
          fontWeight: 500,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: "#9B8B72",
          marginBottom: 4,
        }}
      >
        Consiglio dell&rsquo;AI Sommelier
      </p>

      <WineGlassSvg />

      <h1
        style={{
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: "clamp(28px, 7vw, 36px)",
          fontWeight: 600,
          fontStyle: "italic",
          color: "#FAF5E9",
          lineHeight: 1.15,
          marginBottom: 6,
        }}
      >
        {tipo_vino}
      </h1>

      {sottotitolo && (
        <p
          style={{
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 14,
            fontStyle: "italic",
            fontWeight: 300,
            color: "#9B8B72",
            letterSpacing: "0.04em",
          }}
        >
          {sottotitolo}
        </p>
      )}
    </div>
  );
}
