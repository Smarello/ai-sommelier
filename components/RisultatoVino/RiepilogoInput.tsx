"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  file: File | null;
  testo: string;
};

export default function RiepilogoInput({ file, testo }: Props) {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [lightboxAperto, setLightboxAperto] = useState(false);
  const thumbnailRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!file) {
      setObjectUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!lightboxAperto) return;

    const triggerPrecedente = thumbnailRef.current;
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setLightboxAperto(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      triggerPrecedente?.focus();
    };
  }, [lightboxAperto]);

  const testoTrim = testo.trim();
  const haFoto = file !== null && objectUrl !== null;
  const haTesto = testoTrim.length > 0;

  if (!haFoto && !haTesto) return null;

  const eyebrow = haFoto && haTesto
    ? "La tua analisi"
    : haFoto
      ? "La tua foto"
      : "Il tuo piatto";

  return (
    <>
      <section
        data-testid="riepilogo-input"
        aria-label="Riepilogo input"
        style={{
          background: "rgba(34,9,26,0.6)",
          border: "1px solid rgba(196,152,67,0.15)",
          borderRadius: 12,
          padding: "16px 20px",
          marginBottom: 20,
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 12,
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            stroke="#C49843"
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{ opacity: 0.6, flexShrink: 0 }}
          >
            {haFoto ? (
              <>
                <rect x="2" y="4" width="14" height="11" rx="2" />
                <circle cx="9" cy="9.5" r="2.5" />
                <path d="M6 4l1-2h4l1 2" />
              </>
            ) : (
              <>
                <path d="M3 9h12M9 3v3M4 6c0 5.5 10 5.5 10 0" />
                <path d="M7 15h4" />
              </>
            )}
          </svg>
          <span
            style={{
              fontSize: 9,
              fontWeight: 600,
              letterSpacing: "0.28em",
              textTransform: "uppercase",
              color: "#9B8B72",
            }}
          >
            {eyebrow}
          </span>
        </div>

        <div
          style={{
            height: 1,
            background: "rgba(196,152,67,0.1)",
            marginBottom: 16,
          }}
        />

        {haFoto && objectUrl && (
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button
              type="button"
              ref={thumbnailRef}
              data-testid="thumbnail-foto"
              aria-label="Visualizza foto a schermo intero"
              onClick={() => setLightboxAperto(true)}
              style={{
                position: "relative",
                flexShrink: 0,
                padding: 0,
                background: "transparent",
                border: "none",
                cursor: "pointer",
                borderRadius: 10,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={objectUrl}
                alt="Miniatura del piatto inviato"
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 10,
                  objectFit: "cover",
                  border: "1px solid rgba(196,152,67,0.25)",
                  display: "block",
                }}
              />
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: 5,
                  right: 5,
                  width: 22,
                  height: 22,
                  background: "rgba(13,4,9,0.75)",
                  border: "1px solid rgba(196,152,67,0.35)",
                  borderRadius: 5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#C49843",
                  backdropFilter: "blur(4px)",
                }}
              >
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 10 10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.4}
                  strokeLinecap="round"
                >
                  <path d="M1 4V1h3M6 1h3v3M9 6v3H6M4 9H1V6" />
                </svg>
              </span>
            </button>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p
                style={{
                  fontSize: 12,
                  color: "#9B8B72",
                  lineHeight: 1.45,
                  margin: 0,
                }}
              >
                <strong
                  style={{
                    display: "block",
                    fontSize: 13,
                    fontWeight: 500,
                    color: "#EDE0C4",
                    marginBottom: 2,
                  }}
                >
                  Foto del piatto
                </strong>
                Tocca la miniatura per ingrandirla
              </p>
            </div>
          </div>
        )}

        {haFoto && haTesto && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              margin: "16px 0",
            }}
            aria-hidden="true"
          >
            <span
              style={{
                flex: 1,
                height: 1,
                background: "rgba(196,152,67,0.1)",
              }}
            />
            <span
              style={{
                fontSize: 8,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: "rgba(155,139,114,0.4)",
              }}
            >
              e anche
            </span>
            <span
              style={{
                flex: 1,
                height: 1,
                background: "rgba(196,152,67,0.1)",
              }}
            />
          </div>
        )}

        {haTesto && (
          <>
            {haFoto && (
              <p
                style={{
                  fontSize: 9,
                  fontWeight: 600,
                  letterSpacing: "0.28em",
                  textTransform: "uppercase",
                  color: "#9B8B72",
                  marginBottom: 8,
                  margin: "0 0 8px",
                }}
              >
                Note aggiuntive
              </p>
            )}
            <p
              data-testid="riepilogo-testo"
              style={{
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: 17,
                fontWeight: 400,
                fontStyle: "italic",
                color: "#EDE0C4",
                lineHeight: 1.55,
                margin: 0,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              {testoTrim}
            </p>
          </>
        )}
      </section>

      {lightboxAperto && haFoto && objectUrl && (
        <div
          data-testid="lightbox-foto"
          role="dialog"
          aria-modal="true"
          aria-label="Visualizzazione foto a schermo intero"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(13,4,9,0.94)",
            backdropFilter: "blur(16px)",
            zIndex: 200,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "16px 20px",
              borderBottom: "1px solid rgba(196,152,67,0.1)",
            }}
          >
            <span
              style={{
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: "0.25em",
                textTransform: "uppercase",
                color: "#9B8B72",
              }}
            >
              Foto del piatto
            </span>
            <button
              type="button"
              ref={closeButtonRef}
              data-testid="btn-chiudi-lightbox"
              aria-label="Chiudi"
              onClick={() => setLightboxAperto(false)}
              style={{
                width: 36,
                height: 36,
                background: "rgba(34,9,26,0.7)",
                border: "1px solid rgba(196,152,67,0.3)",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#EDE0C4",
                fontSize: 18,
                lineHeight: 1,
                cursor: "pointer",
              }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M2 2l10 10M12 2L2 12" />
              </svg>
            </button>
          </div>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={objectUrl}
            alt="Foto del piatto a schermo intero"
            style={{
              maxWidth: "min(90vw, 480px)",
              maxHeight: "75vh",
              borderRadius: 16,
              border: "1px solid rgba(196,152,67,0.2)",
              objectFit: "contain",
              boxShadow: "0 32px 80px rgba(0,0,0,0.7)",
            }}
          />
        </div>
      )}
    </>
  );
}
