type SpiegazioneSempliceProps = {
  spiegazione: string;
};

export default function SpiegazioneSemplice({ spiegazione }: SpiegazioneSempliceProps) {
  return (
    <section aria-labelledby="spiegazione-label" style={{ marginBottom: 24 }}>
      <p
        id="spiegazione-label"
        style={{
          fontSize: 10,
          fontWeight: 500,
          letterSpacing: "0.28em",
          textTransform: "uppercase",
          color: "#9B8B72",
          marginBottom: 12,
        }}
      >
        Perché questo vino
      </p>
      <p
        style={{
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: 20,
          fontWeight: 300,
          lineHeight: 1.75,
          color: "#EDE0C4",
          margin: 0,
        }}
      >
        {spiegazione}
      </p>
    </section>
  );
}
