"use client";

import { useState } from "react";
import UploadFotoGalleria from "@/components/InputPiatto/UploadFotoGalleria";
import ScattoFotocamera from "@/components/InputPiatto/ScattoFotocamera";
import InputTesto from "@/components/InputPiatto/InputTesto";

type InputTab = "galleria" | "fotocamera";

function GalleryIcon() {
  return (
    <svg
      width="15"
      height="13"
      viewBox="0 0 24 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="1" y="2" width="22" height="16" rx="2" />
      <circle cx="8" cy="8" r="2" />
      <path d="M21 14 L16 9 L10 15" />
      <path d="M13 14 L11 12 L8 15" />
    </svg>
  );
}

function CameraTabIcon() {
  return (
    <svg
      width="15"
      height="13"
      viewBox="0 0 26 22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="1" y="5" width="24" height="16" rx="3" />
      <circle cx="13" cy="13" r="4.5" />
      <path d="M9 5 L9 2 Q9 1 10 1 L16 1 Q17 1 17 2 L17 5" />
    </svg>
  );
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<InputTab>("fotocamera");
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [testoInput, setTestoInput] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [risultato, setRisultato] = useState<string | null>(null);
  const [errore, setErrore] = useState<string | null>(null);

  function handleTabChange(tab: InputTab) {
    if (tab !== activeTab) {
      setActiveTab(tab);
      setActiveFile(null);
    }
  }

  async function handleScopriVino() {
    setLoading(true);
    setRisultato(null);
    setErrore(null);

    const formData = new FormData();
    if (activeFile) formData.append("image", activeFile);
    if (testoInput.trim()) formData.append("text", testoInput.trim());

    try {
      const response = await fetch("/api/analizza", { method: "POST", body: formData });
      const text = await response.text();
      if (!response.ok) {
        const parsed = JSON.parse(text) as { error?: string };
        setErrore(parsed.error ?? "Errore sconosciuto");
      } else {
        setRisultato(text);
      }
    } catch {
      setErrore("Impossibile contattare il servizio. Riprova.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#13060F",
        color: "#EDE0C4",
        fontFamily: "-apple-system, system-ui, sans-serif",
        overflowX: "hidden",
      }}
    >
      {/* Background ornament */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          top: -80,
          right: -60,
          width: 340,
          height: 560,
          pointerEvents: "none",
          zIndex: 0,
        }}
      >
        <svg viewBox="0 0 320 540" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M160 40 C80 40 24 120 24 192 C24 250 62 300 114 322 L100 450 L60 460 L260 460 L220 450 L206 322 C258 300 296 250 296 192 C296 120 240 40 160 40Z"
            stroke="rgba(196,152,67,0.04)" strokeWidth="1.5" fill="rgba(196,152,67,0.012)"
          />
        </svg>
      </div>

      <div style={{ maxWidth: 440, margin: "0 auto", padding: "0 20px", position: "relative", zIndex: 2 }}>

        {/* Header */}
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "24px 0 12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <svg width="28" height="32" viewBox="0 0 28 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M14 4 Q18 1 21 0" stroke="#C49843" strokeWidth="1.2" fill="none" strokeLinecap="round" />
              <path d="M14 4 Q20 3 21 9 Q16 12 14 9 Q12 12 7 9 Q8 3 14 4Z" stroke="#C49843" strokeWidth="0.8" fill="rgba(196,152,67,0.12)" strokeLinejoin="round" />
              <circle cx="14" cy="14" r="4" fill="#7A1E3F" opacity="0.7" />
              <circle cx="8" cy="20" r="4" fill="#7A1E3F" opacity="0.65" />
              <circle cx="20" cy="20" r="4" fill="#7A1E3F" opacity="0.65" />
            </svg>
            <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 13, fontWeight: 400, letterSpacing: "0.32em", textTransform: "uppercase" }}>
              <span style={{ color: "#C49843" }}>Ai</span>
              <span style={{ color: "#9B8B72" }}>Sommelier</span>
            </div>
          </div>
        </header>

        {/* Hero */}
        <section style={{ padding: "16px 0 8px" }}>
          <p style={{ fontSize: 10, fontWeight: 500, letterSpacing: "0.3em", textTransform: "uppercase", color: "#C49843", opacity: 0.8, marginBottom: 8 }}>
            Foto del piatto
          </p>
          <h1 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: "clamp(28px, 8vw, 36px)", fontWeight: 300, lineHeight: 1.15, color: "#FAF5E9", marginBottom: 4 }}>
            Fotografa il tuo <em style={{ fontStyle: "italic", color: "#C49843" }}>piatto</em>
          </h1>
          <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 15, fontWeight: 300, fontStyle: "italic", color: "#9B8B72", lineHeight: 1.5, marginBottom: 24 }}>
            Scatta o carica una foto del piatto e lascia che l&rsquo;AI scelga il vino ideale
          </p>
        </section>

        {/* Ornamental divider */}
        <div aria-hidden="true" style={{ display: "flex", alignItems: "center", margin: "24px 0" }}>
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

        {/* Input card */}
        <div
          style={{
            background: "#22091A",
            border: "1px solid rgba(196,152,67,0.22)",
            borderRadius: 18,
            padding: 20,
          }}
        >
          {/* Tab switcher */}
          <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
            {(["fotocamera", "galleria"] as InputTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => handleTabChange(tab)}
                style={{
                  flex: 1,
                  padding: "10px 14px",
                  minHeight: 44,
                  background:
                    activeTab === tab ? "rgba(196,152,67,0.12)" : "transparent",
                  border: `1px solid ${
                    activeTab === tab
                      ? "rgba(196,152,67,0.6)"
                      : "rgba(196,152,67,0.22)"
                  }`,
                  borderRadius: 8,
                  color: activeTab === tab ? "#C49843" : "#9B8B72",
                  fontSize: 11,
                  fontWeight: 500,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 7,
                }}
              >
                {tab === "galleria" ? <GalleryIcon /> : <CameraTabIcon />}
                {tab === "galleria" ? "Galleria" : "Fotocamera"}
              </button>
            ))}
          </div>

          {activeTab === "galleria" && (
            <UploadFotoGalleria onFileChange={setActiveFile} />
          )}
          {activeTab === "fotocamera" && (
            <ScattoFotocamera onFileChange={setActiveFile} />
          )}

          {/* Text input */}
          <div style={{ marginTop: 16 }}>
            <InputTesto onTestoChange={setTestoInput} />
          </div>

          <div style={{ marginTop: 20 }}>
            <button
              type="button"
              disabled={loading || (!activeFile && testoInput.trim() === "")}
              onClick={handleScopriVino}
              style={{
                display: "block",
                width: "100%",
                padding: "16px 32px",
                background: "linear-gradient(135deg, #C49843 0%, #9A7428 100%)",
                color: "#0D0409",
                fontFamily: "-apple-system, system-ui, sans-serif",
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                border: "none",
                borderRadius: 999,
                cursor: !loading && (activeFile || testoInput.trim() !== "") ? "pointer" : "not-allowed",
                opacity: !loading && (activeFile || testoInput.trim() !== "") ? 1 : 0.35,
                textAlign: "center",
              }}
            >
              {loading ? "Analisi in corso…" : <>Scopri il vino <span style={{ marginLeft: 6, opacity: 0.7 }}>→</span></>}
            </button>
          </div>

          {errore && (
            <div role="alert" style={{ marginTop: 16, padding: "12px 16px", background: "rgba(122,30,63,0.25)", border: "1px solid rgba(122,30,63,0.5)", borderRadius: 10, color: "#EDE0C4", fontSize: 13 }}>
              {errore}
            </div>
          )}

          {risultato && (
            <pre style={{ marginTop: 16, padding: "12px 16px", background: "rgba(196,152,67,0.06)", border: "1px solid rgba(196,152,67,0.2)", borderRadius: 10, color: "#EDE0C4", fontSize: 11, overflowX: "auto", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
              {JSON.stringify(JSON.parse(risultato), null, 2)}
            </pre>
          )}
        </div>

        {/* Footer */}
        <p style={{ textAlign: "center", fontSize: 11, color: "#9B8B72", opacity: 0.5, padding: "16px 0 8px", letterSpacing: "0.08em" }}>
          Nessun account · Nessun dato salvato · Solo AI Sommelier
        </p>
        <div style={{ height: 48 }} />
      </div>
    </main>
  );
}
