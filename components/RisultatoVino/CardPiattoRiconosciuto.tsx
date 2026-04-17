type CardPiattoRiconosciutoProps = {
  piatto_riconosciuto: string;
  confidence: number;
};

function colorePerConfidence(confidence: number): string {
  if (confidence >= 75) return "rgba(154,184,154,0.85)";
  if (confidence >= 50) return "rgba(155,139,114,0.9)";
  return "rgba(181,92,40,0.8)";
}

export default function CardPiattoRiconosciuto({
  piatto_riconosciuto,
  confidence,
}: CardPiattoRiconosciutoProps) {
  const percentuale = Math.round(confidence);
  const coloreConfidence = colorePerConfidence(confidence);

  return (
    <section
      data-testid="card-piatto-riconosciuto"
      aria-label="Piatto riconosciuto"
      style={{ marginBottom: 20 }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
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
          Piatto riconosciuto
        </p>

        <p
          data-testid="confidence-indicatore"
          style={{
            display: "inline-flex",
            alignItems: "baseline",
            gap: 5,
            fontFamily: "-apple-system, system-ui, sans-serif",
            fontSize: 10,
            fontWeight: 500,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "rgba(155,139,114,0.8)",
            margin: 0,
          }}
        >
          <span>Confidenza</span>
          <span
            data-testid="confidence-percentuale"
            aria-label={`Confidenza ${percentuale}%`}
            style={{
              color: coloreConfidence,
              letterSpacing: "0.06em",
              fontWeight: 600,
            }}
          >
            {percentuale}%
          </span>
        </p>
      </div>

      <h1
        style={{
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: "clamp(28px, 7vw, 36px)",
          fontWeight: 600,
          fontStyle: "italic",
          color: "#FAF5E9",
          lineHeight: 1.15,
        }}
      >
        {piatto_riconosciuto}
      </h1>
    </section>
  );
}
