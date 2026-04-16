"use client";

import { useRef, useState, useEffect } from "react";

interface Props {
  onFileChange: (file: File | null) => void;
}

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

type CameraDetection = "detecting" | "available" | "unavailable";
type CameraState = "empty" | "streaming" | "preview" | "error";
type CaptureError = "size" | "type";

interface CaptureErrorInfo {
  kind: CaptureError;
  filename: string;
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  return Math.round(bytes / 1024) + " KB";
}

function CameraIcon({
  width = 26,
  height = 22,
  strokeWidth = 1.5,
}: {
  width?: number;
  height?: number;
  strokeWidth?: number;
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 26 22"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="1" y="5" width="24" height="16" rx="3" />
      <circle cx="13" cy="13" r="4.5" />
      <circle cx="13" cy="13" r="2" />
      <path d="M9 5 L9 2 Q9 1 10 1 L16 1 Q17 1 17 2 L17 5" />
      <circle cx="21" cy="9" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function ScattoFotocamera({ onFileChange }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const captureInputRef = useRef<HTMLInputElement>(null);

  const [detection, setDetection] = useState<CameraDetection>("detecting");
  const [cameraState, setCameraState] = useState<CameraState>("empty");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [captureError, setCaptureError] = useState<CaptureErrorInfo | null>(null);

  // Rileva disponibilità camera su mount
  useEffect(() => {
    if (!navigator.mediaDevices?.enumerateDevices) {
      setDetection("unavailable");
      return;
    }
    navigator.mediaDevices
      .enumerateDevices()
      .then((devices) => {
        const hasCamera = devices.some((d) => d.kind === "videoinput");
        setDetection(hasCamera ? "available" : "unavailable");
      })
      .catch(() => setDetection("unavailable"));
  }, []);

  useEffect(() => {
    if (cameraState === "streaming" && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraState]);

  useEffect(() => {
    return () => {
      stopStream();
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  function stopStream() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  function updatePreviewUrl(url: string | null) {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = url;
    setPreviewUrl(url);
  }

  function handleCaptureInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setCaptureError({ kind: "type", filename: file.name });
      setCameraState("error");
      onFileChange(null);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setCaptureError({ kind: "size", filename: file.name });
      setCameraState("error");
      onFileChange(null);
      return;
    }

    const url = URL.createObjectURL(file);
    updatePreviewUrl(url);
    setSelectedFile(file);
    setCaptureError(null);
    setCameraState("preview");
    onFileChange(file);
  }

  async function handleOpenCamera() {
    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }
      streamRef.current = stream;
      setCameraState("streaming");
    } catch {
      // getUserMedia failed — fall back to native file input
      captureInputRef.current?.click();
    }
  }

  function handleCapture() {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        stopStream();
        const file = new File([blob], `foto-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        const url = URL.createObjectURL(file);
        updatePreviewUrl(url);
        setSelectedFile(file);
        setCaptureError(null);
        setCameraState("preview");
        onFileChange(file);
      },
      "image/jpeg",
      0.92
    );
  }

  function handleCancelStream() {
    stopStream();
    setCameraState("empty");
  }

  function handleRemove() {
    updatePreviewUrl(null);
    setSelectedFile(null);
    setCaptureError(null);
    setCameraState("empty");
    onFileChange(null);
  }

  const extLabel = selectedFile
    ? selectedFile.type.split("/")[1]?.toUpperCase() ?? ""
    : "";

  // --- Stato: rilevamento in corso ---
  if (detection === "detecting") {
    return (
      <div
        style={{
          border: "2px dashed rgba(196,152,67,0.18)",
          borderRadius: 10,
          padding: "32px 20px",
          textAlign: "center",
          background: "rgba(13,4,9,0.4)",
        }}
        aria-busy="true"
        aria-label="Verifica disponibilità fotocamera"
      />
    );
  }

  // --- Stato: fotocamera non disponibile ---
  if (detection === "unavailable") {
    return (
      <div>
        <div
          role="status"
          aria-live="polite"
          style={{
            background: "rgba(34,9,26,0.5)",
            border: "1px solid rgba(196,152,67,0.18)",
            borderRadius: 10,
            padding: "12px 16px",
            marginBottom: 12,
            fontSize: 13,
            color: "#9B8B72",
          }}
        >
          Stai usando un desktop — la fotocamera potrebbe non essere disponibile.
        </div>
        <div
          aria-disabled="true"
          style={{
            border: "2px dashed rgba(196,152,67,0.18)",
            borderRadius: 10,
            padding: "32px 20px",
            textAlign: "center",
            background: "rgba(13,4,9,0.4)",
            opacity: 0.5,
            cursor: "not-allowed",
          }}
        >
          <p
            style={{
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 17,
              color: "#EDE0C4",
              marginBottom: 8,
            }}
          >
            Fotocamera non disponibile su questo dispositivo
          </p>
          <p style={{ fontSize: 11, color: "#9B8B72" }}>
            Passa alla tab Galleria per caricare una foto
          </p>
        </div>
      </div>
    );
  }

  // --- Camera disponibile ---
  return (
    <div>
      {/* Input nascosto per capture nativo (mobile) e test */}
      <input
        ref={captureInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        aria-hidden="true"
        className="sr-only"
        onChange={handleCaptureInputChange}
      />

      {/* Empty state */}
      {cameraState === "empty" && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Scatta una foto con la fotocamera"
          onClick={handleOpenCamera}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleOpenCamera();
            }
          }}
          style={{
            border: "2px dashed rgba(196,152,67,0.28)",
            borderRadius: 10,
            padding: "32px 20px",
            textAlign: "center",
            background: "rgba(13,4,9,0.4)",
            cursor: "pointer",
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              margin: "0 auto 12px",
              border: "1px solid rgba(196,152,67,0.22)",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#C49843",
              opacity: 0.7,
              background:
                "radial-gradient(circle at 40% 35%, rgba(196,152,67,0.08) 0%, transparent 70%)",
            }}
            aria-hidden="true"
          >
            <CameraIcon />
          </div>
          <p
            style={{
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 17,
              color: "#EDE0C4",
              marginBottom: 4,
            }}
          >
            Scatta una foto
          </p>
          <p
            style={{
              fontSize: 11,
              letterSpacing: "0.08em",
              color: "#9B8B72",
              marginBottom: 20,
            }}
          >
            Fotocamera &nbsp;·&nbsp; JPG · PNG · WebP
          </p>
          <span
            aria-hidden="true"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "12px 24px",
              background:
                "linear-gradient(135deg, rgba(196,152,67,0.18) 0%, rgba(196,152,67,0.08) 100%)",
              border: "1px solid #C49843",
              borderRadius: 999,
              color: "#C49843",
              fontSize: 12,
              fontWeight: 500,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            <CameraIcon width={14} height={12} strokeWidth={2} />
            Apri fotocamera
          </span>
        </div>
      )}

      {/* Streaming state */}
      {cameraState === "streaming" && (
        <div
          style={{
            border: "2px solid rgba(196,152,67,0.55)",
            borderRadius: 10,
            overflow: "hidden",
          }}
        >
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{ width: "100%", height: 220, objectFit: "cover", display: "block" }}
          />
          <div
            style={{
              padding: "12px 16px",
              display: "flex",
              gap: 10,
              borderTop: "1px solid rgba(196,152,67,0.22)",
              background: "rgba(13,4,9,0.35)",
            }}
          >
            <button
              type="button"
              onClick={handleCapture}
              style={{
                flex: 1,
                padding: "10px 16px",
                minHeight: 44,
                background: "linear-gradient(135deg, #C49843 0%, #9A7428 100%)",
                border: "none",
                borderRadius: 999,
                color: "#0D0409",
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <CameraIcon width={14} height={12} strokeWidth={2} />
              Scatta foto
            </button>
            <button
              type="button"
              onClick={handleCancelStream}
              style={{
                padding: "10px 20px",
                minHeight: 44,
                background: "transparent",
                border: "1px solid rgba(196,152,67,0.35)",
                borderRadius: 999,
                color: "#9B8B72",
                fontSize: 12,
                fontWeight: 500,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                cursor: "pointer",
              }}
            >
              Annulla
            </button>
          </div>
        </div>
      )}

      {/* Preview state */}
      {cameraState === "preview" && previewUrl && selectedFile && (
        <div
          style={{
            border: "2px solid rgba(196,152,67,0.55)",
            borderRadius: 10,
            overflow: "hidden",
          }}
        >
          <div style={{ position: "relative" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Foto del piatto scattata"
              style={{ width: "100%", height: 220, objectFit: "cover", display: "block" }}
            />
            <span
              aria-label="Fonte: fotocamera"
              style={{
                position: "absolute",
                top: 8,
                left: 8,
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                padding: "3px 9px 3px 6px",
                background: "rgba(13,4,9,0.75)",
                border: "1px solid rgba(196,152,67,0.30)",
                borderRadius: 999,
                fontSize: 10,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "rgba(196,152,67,0.80)",
              }}
            >
              <CameraIcon width={10} height={9} strokeWidth={2.5} />
              Fotocamera
            </span>
            <button
              type="button"
              onClick={handleRemove}
              aria-label="Rimuovi foto fotocamera"
              style={{
                position: "absolute",
                top: 8,
                right: 8,
                background: "rgba(13,4,9,0.80)",
                border: "1px solid rgba(196,152,67,0.35)",
                borderRadius: "50%",
                width: 44,
                height: 44,
                color: "#9B8B72",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div
            style={{
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              gap: 12,
              borderTop: "1px solid rgba(196,152,67,0.22)",
              background: "rgba(13,4,9,0.35)",
            }}
          >
            <span
              style={{ color: "#C49843", opacity: 0.6, flexShrink: 0 }}
              aria-hidden="true"
            >
              <CameraIcon width={14} height={12} strokeWidth={1.8} />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p
                style={{
                  fontSize: 13,
                  color: "#EDE0C4",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {selectedFile.name}
              </p>
              <p style={{ fontSize: 11, color: "#9B8B72", marginTop: 2 }}>
                {formatFileSize(selectedFile.size)} · {extLabel}
              </p>
            </div>
            <span
              style={{ color: "#6A8A6A", flexShrink: 0 }}
              aria-label="File accettato"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
          </div>
        </div>
      )}

      {/* Error state */}
      {cameraState === "error" && captureError && (
        <>
          <div
            role="button"
            tabIndex={0}
            aria-label="Scatta una foto con la fotocamera"
            onClick={handleOpenCamera}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleOpenCamera();
              }
            }}
            style={{
              border: "2px dashed rgba(192,57,43,0.5)",
              borderRadius: 10,
              padding: "32px 20px",
              textAlign: "center",
              background: "rgba(192,57,43,0.04)",
              cursor: "pointer",
            }}
          >
            <p
              style={{
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: 17,
                color: "#EDE0C4",
                marginBottom: 4,
              }}
            >
              Riprova
            </p>
          </div>

          <div
            role="alert"
            aria-live="polite"
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 12,
              padding: "12px 16px",
              background: "rgba(192,57,43,0.12)",
              border: "1px solid rgba(192,57,43,0.38)",
              borderRadius: 10,
              marginTop: 12,
            }}
          >
            <span
              style={{ flexShrink: 0, marginTop: 1, color: "#C0392B" }}
              aria-hidden="true"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </span>
            <div style={{ flex: 1 }}>
              <p
                style={{ fontSize: 13, fontWeight: 600, color: "#E57368", marginBottom: 2 }}
              >
                {captureError.kind === "size" ? "File troppo grande" : "Formato non supportato"}
              </p>
              <p style={{ fontSize: 12, color: "#9B8B72", lineHeight: 1.5 }}>
                {captureError.kind === "size"
                  ? `Massimo 10 MB consentiti. Il file selezionato supera il limite ("${captureError.filename}").`
                  : `Formato non accettato. Usa JPG, PNG o WebP ("${captureError.filename}").`}
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
