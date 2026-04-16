"use client";

import { useRef, useState, useEffect } from "react";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface Props {
  onFileChange: (file: File | null) => void;
}

type UploadState = "empty" | "preview" | "error";

type ValidationError = "size" | "type";

interface ErrorInfo {
  kind: ValidationError;
  filename: string;
  filesize: string;
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  return Math.round(bytes / 1024) + " KB";
}

function validateFile(file: File): ErrorInfo | null {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return { kind: "type", filename: file.name, filesize: formatFileSize(file.size) };
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { kind: "size", filename: file.name, filesize: formatFileSize(file.size) };
  }
  return null;
}

export default function UploadFotoGalleria({ onFileChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploadState, setUploadState] = useState<UploadState>("empty");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorInfo, setErrorInfo] = useState<ErrorInfo | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileSelected(file: File | undefined) {
    if (!file) return;

    const error = validateFile(file);
    if (error) {
      setPreviewUrl(null);
      setSelectedFile(null);
      setErrorInfo(error);
      setUploadState("error");
      onFileChange(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setSelectedFile(file);
    setErrorInfo(null);
    setUploadState("preview");
    onFileChange(file);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    handleFileSelected(e.target.files?.[0]);
    e.target.value = "";
  }

  function handleRemove() {
    setPreviewUrl(null);
    setSelectedFile(null);
    setErrorInfo(null);
    setUploadState("empty");
    onFileChange(null);
  }

  function handleZoneClick() {
    inputRef.current?.click();
  }

  function handleZoneKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      inputRef.current?.click();
    }
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setAttribute("data-dragover", "true");
  }

  function handleDragLeave(e: React.DragEvent<HTMLDivElement>) {
    e.currentTarget.removeAttribute("data-dragover");
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.removeAttribute("data-dragover");
    handleFileSelected(e.dataTransfer.files[0]);
  }

  const extLabel = selectedFile
    ? selectedFile.type.split("/")[1]?.toUpperCase() ?? ""
    : "";

  return (
    <div>
      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-hidden="true"
        className="sr-only"
        onChange={handleInputChange}
      />

      {uploadState === "empty" && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Seleziona un'immagine dalla galleria"
          onClick={handleZoneClick}
          onKeyDown={handleZoneKeyDown}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          style={{
            border: "2px dashed rgba(196,152,67,0.28)",
            borderRadius: "10px",
            padding: "32px 20px",
            textAlign: "center",
            background: "rgba(13,4,9,0.4)",
            cursor: "pointer",
          }}
        >
          {/* Gallery icon */}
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
            }}
            aria-hidden="true"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="1.5"
              strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </div>

          <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 17, color: "#EDE0C4", marginBottom: 4 }}>
            Seleziona dalla galleria
          </p>
          <p style={{ fontSize: 11, letterSpacing: "0.08em", color: "#9B8B72", marginBottom: 20 }}>
            JPG &nbsp;·&nbsp; PNG &nbsp;·&nbsp; WebP &nbsp;·&nbsp; max 10 MB
          </p>

          <span
            aria-hidden="true"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "12px 24px",
              background: "linear-gradient(135deg, rgba(196,152,67,0.18) 0%, rgba(196,152,67,0.08) 100%)",
              border: "1px solid #C49843",
              borderRadius: 999,
              color: "#C49843",
              fontSize: 12,
              fontWeight: 500,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            Scegli foto
          </span>
        </div>
      )}

      {uploadState === "preview" && previewUrl && selectedFile && (
        <div
          style={{
            border: "2px solid rgba(196,152,67,0.55)",
            borderRadius: "10px",
            overflow: "hidden",
          }}
        >
          {/* Image preview */}
          <div style={{ position: "relative" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Foto del piatto selezionata"
              style={{ width: "100%", height: 220, objectFit: "cover", display: "block" }}
            />
            {/* Remove button */}
            <button
              type="button"
              onClick={handleRemove}
              aria-label="Rimuovi foto"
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
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* File metadata bar */}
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
            <span style={{ color: "#C49843", opacity: 0.6, flexShrink: 0 }} aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.8"
                strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 13, color: "#EDE0C4", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {selectedFile.name}
              </p>
              <p style={{ fontSize: 11, color: "#9B8B72", marginTop: 2 }}>
                {formatFileSize(selectedFile.size)} · {extLabel}
              </p>
            </div>
            <span style={{ color: "#6A8A6A", flexShrink: 0 }} aria-label="File accettato">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.2"
                strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
          </div>
        </div>
      )}

      {uploadState === "error" && (
        <>
          <div
            role="button"
            tabIndex={0}
            aria-label="Seleziona un'immagine dalla galleria"
            onClick={handleZoneClick}
            onKeyDown={handleZoneKeyDown}
            style={{
              border: "2px dashed rgba(192,57,43,0.5)",
              borderRadius: "10px",
              padding: "32px 20px",
              textAlign: "center",
              background: "rgba(192,57,43,0.04)",
              cursor: "pointer",
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                margin: "0 auto 12px",
                border: "1px solid rgba(192,57,43,0.35)",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#E57368",
                opacity: 0.9,
              }}
              aria-hidden="true"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.5"
                strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
            </div>

            <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 17, color: "#EDE0C4", marginBottom: 4 }}>
              Seleziona dalla galleria
            </p>
            <p style={{ fontSize: 11, letterSpacing: "0.08em", color: "#9B8B72", marginBottom: 20 }}>
              JPG &nbsp;·&nbsp; PNG &nbsp;·&nbsp; WebP &nbsp;·&nbsp; max 10 MB
            </p>

            <span
              aria-hidden="true"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "12px 24px",
                background: "linear-gradient(135deg, rgba(192,57,43,0.12) 0%, rgba(192,57,43,0.05) 100%)",
                border: "1px solid rgba(192,57,43,0.6)",
                borderRadius: 999,
                color: "#E57368",
                fontSize: 12,
                fontWeight: 500,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              Scegli un altro file
            </span>
          </div>

          {/* Error banner */}
          {errorInfo && (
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
                borderRadius: "10px",
                marginTop: 12,
              }}
            >
              <span style={{ flexShrink: 0, marginTop: 1, color: "#C0392B" }} aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2"
                  strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              </span>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: "#E57368", marginBottom: 2 }}>
                  {errorInfo.kind === "size" ? "File troppo grande" : "Formato non supportato"}
                </p>
                <p style={{ fontSize: 12, color: "#9B8B72", lineHeight: 1.5 }}>
                  {errorInfo.kind === "size"
                    ? `Massimo 10 MB consentiti. Il file selezionato supera il limite ("${errorInfo.filename}" · ${errorInfo.filesize}).`
                    : `Formato non accettato. Usa JPG, PNG o WebP ("${errorInfo.filename}").`}
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
