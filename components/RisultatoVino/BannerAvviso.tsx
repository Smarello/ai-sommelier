type Props = {
  visibile: boolean;
};

export default function BannerAvviso({ visibile }: Props) {
  if (!visibile) return null;

  return (
    <div
      role="alert"
      data-testid="banner-avviso"
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        background: "rgba(181,92,40,0.14)",
        border: "1px solid rgba(181,92,40,0.4)",
        borderRadius: 10,
        padding: "14px 16px",
        marginBottom: 24,
      }}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#B55C28"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        style={{ flexShrink: 0, marginTop: 1 }}
      >
        <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
      <p
        style={{
          margin: 0,
          fontSize: 14,
          lineHeight: 1.5,
          color: "#EDE0C4",
          fontFamily: "-apple-system, system-ui, sans-serif",
        }}
      >
        Il consiglio è puramente indicativo — le informazioni ricevute potrebbero essere insufficienti.
      </p>
    </div>
  );
}
