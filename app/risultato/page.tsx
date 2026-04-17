"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

import BannerAvviso from "@/components/RisultatoVino/BannerAvviso";
import CardPiattoRiconosciuto from "@/components/RisultatoVino/CardPiattoRiconosciuto";
import CardTipoVino from "@/components/RisultatoVino/CardTipoVino";
import GrigliaEsempi from "@/components/RisultatoVino/GrigliaEsempi";
import RiepilogoInput from "@/components/RisultatoVino/RiepilogoInput";
import SpiegazioneSemplice from "@/components/RisultatoVino/SpiegazioneSemplice";
import SpiegazioneTecnica from "@/components/RisultatoVino/SpiegazioneTecnica";
import { getAnalisiInput } from "@/lib/analisiStore";
import { parsePartialRisultato } from "@/lib/streamParser";
import type { RisultatoAbbinamento } from "@/types";

type StatoUI = "caricamento" | "streaming" | "completo" | "errore" | "vuoto";

// ---------------------------------------------------------------------------
// Navbar
// ---------------------------------------------------------------------------
function Navbar() {
  return (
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
  );
}

// ---------------------------------------------------------------------------
// Skeleton components
// ---------------------------------------------------------------------------
function SkeletonCardPiattoRiconosciuto() {
  return (
    <div
      className="sk-pulse"
      style={{ width: "100%", height: 120, marginBottom: 8 }}
      aria-hidden="true"
    />
  );
}

function SkeletonCardTipoVino() {
  return (
    <div
      className="sk-pulse"
      style={{ width: "100%", height: 120, marginBottom: 32 }}
      aria-hidden="true"
    />
  );
}

function SkeletonGrigliaEsempi() {
  return (
    <div
      className="sk-pulse"
      style={{ width: "100%", height: 200, marginBottom: 32 }}
      aria-hidden="true"
    />
  );
}

function SkeletonSpiegazione() {
  return (
    <div style={{ marginBottom: 24, display: "flex", flexDirection: "column", gap: 12 }} aria-hidden="true">
      <div className="sk-pulse" style={{ width: "100%", height: 16 }} />
      <div className="sk-pulse" style={{ width: "85%", height: 16 }} />
      <div className="sk-pulse" style={{ width: "60%", height: 16 }} />
    </div>
  );
}

function SkeletonSpiegazioneTecnica() {
  return (
    <div style={{ borderTop: "1px solid rgba(196,152,67,0.18)", marginBottom: 32, padding: "16px 0" }} aria-hidden="true">
      <div className="sk-pulse" style={{ width: "40%", height: 12 }} />
    </div>
  );
}

function SkeletonRisultato() {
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
      <Navbar />
      <main
        className="max-w-[440px] lg:max-w-5xl mx-auto"
        style={{ padding: "32px 20px 64px" }}
      >
        <div className="lg:grid lg:grid-cols-2 lg:gap-10">
          <section className="min-w-0">
            <SkeletonCardPiattoRiconosciuto />
            <SkeletonCardTipoVino />
          </section>
          <section className="min-w-0">
            <SkeletonGrigliaEsempi />
            <SkeletonSpiegazione />
          </section>
        </div>
      </main>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ErroreView
// ---------------------------------------------------------------------------
function ErroreView({ onRiprova }: { onRiprova: () => void }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#13060F",
        color: "#EDE0C4",
        fontFamily: "-apple-system, system-ui, sans-serif",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 20px",
      }}
    >
      <div
        style={{
          maxWidth: 400,
          width: "100%",
          background: "linear-gradient(135deg, rgba(34,9,26,0.95) 0%, rgba(19,6,15,0.95) 100%)",
          border: "1px solid rgba(122,30,63,0.45)",
          borderRadius: 16,
          padding: "40px 32px",
          textAlign: "center",
        }}
      >
        {/* Icona errore */}
        <div style={{ marginBottom: 24 }}>
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="rgba(122,30,63,0.9)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>

        <h2
          style={{
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 22,
            fontWeight: 400,
            fontStyle: "italic",
            color: "#EDE0C4",
            margin: "0 0 16px",
          }}
        >
          Qualcosa è andato storto
        </h2>

        <p
          style={{
            fontSize: 14,
            lineHeight: 1.65,
            color: "#9B8B72",
            margin: "0 0 32px",
          }}
        >
          Non è stato possibile analizzare il piatto. Controlla la connessione e riprova.
        </p>

        <button
          data-testid="btn-riprova"
          onClick={onRiprova}
          style={{
            display: "inline-block",
            padding: "12px 32px",
            background: "linear-gradient(135deg, #C49843 0%, #A07830 100%)",
            color: "#13060F",
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
          }}
        >
          Riprova
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// VuotoView
// ---------------------------------------------------------------------------
function VuotoView() {
  return (
    <div
      data-testid="vuoto-view"
      style={{
        minHeight: "100vh",
        background: "#13060F",
        color: "#EDE0C4",
        fontFamily: "-apple-system, system-ui, sans-serif",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 20px",
      }}
    >
      <div
        style={{
          maxWidth: 400,
          width: "100%",
          background: "rgba(34,9,26,0.8)",
          border: "1px solid rgba(196,152,67,0.22)",
          borderRadius: 16,
          padding: "40px 32px",
          textAlign: "center",
        }}
      >
        <h2
          style={{
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 22,
            fontWeight: 400,
            fontStyle: "italic",
            color: "#EDE0C4",
            margin: "0 0 16px",
          }}
        >
          Nessun piatto da analizzare
        </h2>

        <p
          style={{
            fontSize: 14,
            lineHeight: 1.65,
            color: "#9B8B72",
            margin: "0 0 32px",
          }}
        >
          Per ricevere un consiglio, fotografa o descrivi un piatto dalla pagina principale.
        </p>

        <a
          href="/"
          style={{
            display: "inline-block",
            padding: "12px 32px",
            background: "linear-gradient(135deg, #C49843 0%, #A07830 100%)",
            color: "#13060F",
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            textDecoration: "none",
            borderRadius: 8,
          }}
        >
          Torna alla home
        </a>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// RisultatoInner — logica fetch + streaming
// ---------------------------------------------------------------------------
function RisultatoInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [stato, setStato] = useState<StatoUI>("caricamento");
  const [parziale, setParziale] = useState<Partial<RisultatoAbbinamento>>({});
  const [inputIniziale] = useState(() => getAnalisiInput());

  useEffect(() => {
    const { file, text } = inputIniziale;
    if (!file && !text.trim()) {
      setStato("vuoto");
      return;
    }
    const formData = new FormData();
    if (file) formData.append("image", file);
    if (text.trim()) formData.append("text", text);

    const abortController = new AbortController();

    void (async () => {
      try {
        const res = await fetch("/api/analizza", {
          method: "POST",
          body: formData,
          signal: abortController.signal,
        });
        if (!res.ok) {
          setStato("errore");
          return;
        }
        const reader = res.body?.getReader();
        if (!reader) {
          setStato("errore");
          return;
        }
        const decoder = new TextDecoder();
        let buffer = "";
        setStato("streaming");
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          setParziale(parsePartialRisultato(buffer));
        }
        buffer += decoder.decode();
        setParziale(parsePartialRisultato(buffer));
        setStato("completo");
      } catch (e) {
        if (e instanceof Error && e.name !== "AbortError") {
          setStato("errore");
        }
      }
    })();

    return () => abortController.abort();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const avvisoParam = searchParams.get("avviso_indicativo");
  const mostraAvviso =
    avvisoParam === "false" ? false : (parziale.avviso_indicativo ?? false);

  if (stato === "vuoto") return <VuotoView />;
  if (stato === "errore") return <ErroreView onRiprova={() => router.push("/")} />;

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
      <Navbar />
      <main
        className="max-w-[440px] lg:max-w-5xl mx-auto"
        style={{ padding: "32px 20px 64px" }}
      >
        <BannerAvviso visible={mostraAvviso} />

        <div className="lg:grid lg:grid-cols-2 lg:gap-10">
          <section data-testid="col-left" className="min-w-0" aria-label="Informazioni principali">
            <RiepilogoInput file={inputIniziale.file} testo={inputIniziale.text} />

            {parziale.piatto_riconosciuto && parziale.confidence !== undefined ? (
              <CardPiattoRiconosciuto
                piatto_riconosciuto={parziale.piatto_riconosciuto}
                confidence={parziale.confidence}
              />
            ) : (
              <SkeletonCardPiattoRiconosciuto />
            )}

            {parziale.tipo_vino ? (
              <CardTipoVino tipo_vino={parziale.tipo_vino} />
            ) : (
              <SkeletonCardTipoVino />
            )}
          </section>

          <section data-testid="col-right" className="min-w-0" aria-label="Approfondimento e spiegazione">
            {parziale.esempi && parziale.esempi.length > 0 ? (
              <GrigliaEsempi esempi={parziale.esempi} />
            ) : (
              <SkeletonGrigliaEsempi />
            )}

            {parziale.spiegazione_semplice ? (
              <SpiegazioneSemplice spiegazione={parziale.spiegazione_semplice} />
            ) : (
              <SkeletonSpiegazione />
            )}

            {parziale.spiegazione_tecnica ? (
              <SpiegazioneTecnica spiegazione={parziale.spiegazione_tecnica} />
            ) : (
              <SkeletonSpiegazioneTecnica />
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page export
// ---------------------------------------------------------------------------
export default function RisultatoPage() {
  return (
    <Suspense fallback={<SkeletonRisultato />}>
      <RisultatoInner />
    </Suspense>
  );
}
