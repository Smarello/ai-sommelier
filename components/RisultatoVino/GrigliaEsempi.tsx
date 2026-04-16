type GrigliaEsempiProps = {
  esempi: string[];
};

function PrimaryCard({ nome, indice }: { nome: string; indice: number }) {
  return (
    <article
      role="article"
      aria-label="Scelta principale"
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 16,
        border: "1px solid rgba(196,152,67,0.42)",
        background: "linear-gradient(135deg, #2A0D1E 0%, #1A0811 55%, #220B1A 100%)",
        padding: "24px 24px 20px",
        marginBottom: 12,
      }}
    >
      {/* Gold top stripe */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 2,
          background: "linear-gradient(to right, transparent, #C49843, transparent)",
        }}
      />

      {/* Decorative watermark */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: -12,
          right: 16,
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: 100,
          fontStyle: "italic",
          fontWeight: 300,
          color: "rgba(196,152,67,0.06)",
          lineHeight: 1,
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        {String(indice + 1).padStart(2, "0")}
      </div>

      <p
        style={{
          display: "inline-block",
          fontSize: 9,
          fontWeight: 600,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          color: "#C49843",
          background: "rgba(196,152,67,0.12)",
          border: "1px solid rgba(196,152,67,0.3)",
          borderRadius: 999,
          padding: "3px 10px",
          marginBottom: 16,
        }}
      >
        ★&nbsp; Scelta consigliata
      </p>

      <h2
        style={{
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: "clamp(22px, 5vw, 28px)",
          fontWeight: 600,
          fontStyle: "italic",
          color: "#FAF5E9",
          lineHeight: 1.15,
          marginBottom: 0,
        }}
      >
        {nome}
      </h2>
    </article>
  );
}

function AltCard({ nome, indice }: { nome: string; indice: number }) {
  const num = String(indice + 1).padStart(2, "0");
  return (
    <article
      role="listitem"
      data-num={num}
      style={{
        position: "relative",
        borderRadius: 12,
        border: "1px solid rgba(196,152,67,0.18)",
        background: "#22091A",
        padding: "16px 16px 12px",
        overflow: "hidden",
      }}
    >
      {/* Watermark */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: -8,
          right: 10,
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: 64,
          fontStyle: "italic",
          fontWeight: 300,
          color: "rgba(196,152,67,0.055)",
          lineHeight: 1,
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        {num}
      </div>

      <p
        style={{
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: "0.2em",
          color: "rgba(196,152,67,0.5)",
          marginBottom: 8,
        }}
      >
        {num}
      </p>

      <h3
        style={{
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: 17,
          fontWeight: 600,
          fontStyle: "italic",
          color: "#FAF5E9",
          lineHeight: 1.2,
          marginBottom: 0,
        }}
      >
        {nome}
      </h3>
    </article>
  );
}

export default function GrigliaEsempi({ esempi }: GrigliaEsempiProps) {
  if (!esempi.length) return null;

  const [primary, ...alts] = esempi;

  return (
    <section aria-labelledby="wines-label" style={{ marginBottom: 32 }}>
      <p
        id="wines-label"
        style={{
          fontSize: 10,
          fontWeight: 500,
          letterSpacing: "0.28em",
          textTransform: "uppercase",
          color: "#9B8B72",
          marginBottom: 16,
        }}
      >
        Vini consigliati
      </p>

      <PrimaryCard nome={primary!} indice={0} />

      {alts.length > 0 && (
        <div
          role="list"
          aria-label="Vini alternativi"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
          }}
        >
          {alts.map((nome, i) => (
            <AltCard key={`${i}-${nome}`} nome={nome} indice={i + 1} />
          ))}
        </div>
      )}
    </section>
  );
}
