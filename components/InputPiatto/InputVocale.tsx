"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  onTranscript: (testo: string) => void;
}

type VocaleState = "idle" | "listening" | "error";

interface SpeechRecognitionResultItem {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionResultItem;
  isFinal: boolean;
  length: number;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: unknown) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function MicIcon({ active }: { active: boolean }) {
  return (
    <svg
      width="14"
      height="16"
      viewBox="0 0 14 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2 : 1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="1" width="6" height="9" rx="3" />
      <path d="M1.5 7.5 Q1.5 12 7 12 Q12.5 12 12.5 7.5" />
      <line x1="7" y1="12" x2="7" y2="15" />
      <line x1="4.5" y1="15" x2="9.5" y2="15" />
    </svg>
  );
}

export default function InputVocale({ onTranscript }: Props) {
  const [supportato, setSupportato] = useState<boolean | null>(null);
  const [stato, setStato] = useState<VocaleState>("idle");
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const ctorRef = useRef<SpeechRecognitionCtor | null>(null);

  useEffect(() => {
    const w = window as Window & {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    ctorRef.current = Ctor ?? null;
    setSupportato(Boolean(Ctor));
  }, []);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, []);

  if (supportato !== true) return null;

  function avviaAscolto() {
    const Ctor = ctorRef.current;
    if (!Ctor) {
      setSupportato(false);
      return;
    }

    const recognition = new Ctor();
    recognition.lang = "it-IT";
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      let testo = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const risultato = event.results[i];
        if (risultato) testo += risultato[0].transcript;
      }
      if (testo) onTranscript(testo);
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      setStato((prev) => (prev === "error" ? prev : "idle"));
    };

    recognition.onerror = () => {
      recognitionRef.current = null;
      setStato("error");
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
      setStato("listening");
    } catch {
      recognitionRef.current = null;
      setStato("error");
    }
  }

  function fermaAscolto() {
    recognitionRef.current?.stop();
  }

  function handleClick() {
    if (stato === "listening") fermaAscolto();
    else avviaAscolto();
  }

  const listening = stato === "listening";
  const errore = stato === "error";

  const borderColor = listening
    ? "#C49843"
    : errore
      ? "rgba(192,57,43,0.55)"
      : "rgba(196,152,67,0.35)";
  const textColor = listening ? "#C49843" : errore ? "#E57368" : "#9B8B72";
  const background = listening
    ? "rgba(196,152,67,0.18)"
    : errore
      ? "rgba(192,57,43,0.10)"
      : "transparent";

  const label = listening ? "Stop" : errore ? "Riprova" : "Vocale";
  const ariaLabel = listening
    ? "Ferma trascrizione vocale"
    : errore
      ? "Riprova trascrizione vocale"
      : "Avvia trascrizione vocale";

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      aria-pressed={listening}
      {...(errore ? { "data-stato": "error", title: "Trascrizione non riuscita — riprova" } : {})}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        minWidth: 44,
        minHeight: 28,
        padding: "4px 10px",
        background,
        border: `1px solid ${borderColor}`,
        borderRadius: 999,
        color: textColor,
        fontSize: 10,
        fontWeight: 500,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        cursor: "pointer",
      }}
    >
      <MicIcon active={listening} />
      {label}
    </button>
  );
}
