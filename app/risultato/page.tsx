import Link from "next/link";
import BannerAvviso from "@/components/RisultatoVino/BannerAvviso";
import CardTipoVino from "@/components/RisultatoVino/CardTipoVino";
import GrigliaEsempi from "@/components/RisultatoVino/GrigliaEsempi";
import SpiegazioneSemplice from "@/components/RisultatoVino/SpiegazioneSemplice";
import type { RisultatoAbbinamento } from "@/types";

const mockRisultato: RisultatoAbbinamento = {
  piatto_riconosciuto: "Branzino al forno con patate",
  confidence: 88,
  avviso_indicativo: true,
  tipo_vino: "Vino Bianco",
  esempi: [
    "Vermentino di Sardegna",
    "Greco di Tufo",
    "Vernaccia di San Gimignano",
  ],
  spiegazione_semplice:
    "Il branzino al forno ha carni delicate con un sapore marino pulito. Un bianco secco e minerale esalta questi profumi senza sovrastarli — lasciando il pesce protagonista del piatto.",
  spiegazione_tecnica:
    "Il Vermentino sardo porta note salmastre e di macchia mediterranea che rispecchiano l'origine marina del pesce. La sua acidità media (pH ~3.3) bilancia i grassi della cottura al forno, mentre la vena ammandorlata finale si armonizza con le patate. Servire a 10–12 °C.",
};

export default function RisultatoPage({
  searchParams,
}: {
  searchParams?: { avviso_indicativo?: string };
}) {
  const params = searchParams ?? {};
  const mostraAvviso =
    params.avviso_indicativo === "false"
      ? false
      : mockRisultato.avviso_indicativo;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#13060F",
        color: "#EDE0C4",
        fontFamily: "-apple-system, system-ui, sans-serif",
        overflowX: "hidden",
      }}
    >
      {/* Sticky navbar */}
      <nav
        aria-label="Navigazione"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px 24px",
          borderBottom: "1px solid rgba(196,152,67,0.18)",
          background: "rgba(13,4,9,0.85)",
          backdropFilter: "blur(12px)",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 11,
            fontWeight: 500,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#9B8B72",
            textDecoration: "none",
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Nuovo piatto
        </Link>

        <div
          style={{
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 11,
            fontWeight: 400,
            letterSpacing: "0.28em",
            textTransform: "uppercase",
          }}
        >
          <span style={{ color: "#C49843" }}>Ai</span>
          <span style={{ color: "#9B8B72" }}>Sommelier</span>
        </div>
      </nav>

      {/* Content */}
      <main
        style={{
          maxWidth: 440,
          margin: "0 auto",
          padding: "32px 20px 64px",
        }}
      >
        <BannerAvviso visibile={mostraAvviso} />

        <CardTipoVino
          tipo_vino={mockRisultato.tipo_vino}
          sottotitolo="secco · minerale · fresco"
        />

        {/* Ornamental divider */}
        <div aria-hidden="true" style={{ display: "flex", alignItems: "center", margin: "0 0 28px" }}>
          <div style={{ flex: 1, height: 1, background: "linear-gradient(to right, transparent, rgba(196,152,67,0.35), transparent)" }} />
          <span style={{ margin: "0 12px", flexShrink: 0 }}>
            <svg width="48" height="10" viewBox="0 0 48 10">
              <line x1="0" y1="5" x2="17" y2="5" stroke="rgba(196,152,67,0.4)" strokeWidth="1" />
              <path d="M20 5 L24 1 L28 5 L24 9Z" fill="rgba(196,152,67,0.45)" />
              <line x1="31" y1="5" x2="48" y2="5" stroke="rgba(196,152,67,0.4)" strokeWidth="1" />
            </svg>
          </span>
          <div style={{ flex: 1, height: 1, background: "linear-gradient(to right, transparent, rgba(196,152,67,0.35), transparent)" }} />
        </div>

        <GrigliaEsempi esempi={mockRisultato.esempi} />

        <SpiegazioneSemplice spiegazione={mockRisultato.spiegazione_semplice} />
      </main>
    </div>
  );
}
