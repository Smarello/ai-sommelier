import type { RisultatoAbbinamento } from "@/types";

const STRING_FIELDS: ReadonlyArray<
  keyof Pick<
    RisultatoAbbinamento,
    | "piatto_riconosciuto"
    | "tipo_vino"
    | "spiegazione_semplice"
    | "spiegazione_tecnica"
  >
> = [
  "piatto_riconosciuto",
  "tipo_vino",
  "spiegazione_semplice",
  "spiegazione_tecnica",
];

/**
 * Regex per estrarre un campo stringa da un JSON parziale.
 * Gestisce sequenze di escape come \\n, \\t, \\" ecc.
 */
function buildStringFieldRegex(fieldName: string): RegExp {
  return new RegExp(
    `"${fieldName}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`
  );
}

/**
 * Regex per estrarre un array di stringhe da un JSON parziale.
 * Gestisce valori con escape sequences all'interno degli elementi.
 */
const ARRAY_FIELD_REGEX = new RegExp(
  `"esempi"\\s*:\\s*\\[([^\\]]*)\\]?`
);

const BOOLEAN_FIELD_REGEX = new RegExp(
  `"avviso_indicativo"\\s*:\\s*(true|false)`
);

const NUMBER_FIELD_REGEX = new RegExp(
  `"confidence"\\s*:\\s*([0-9]*\\.?[0-9]+)`
);

/**
 * Type guard: verifica che l'oggetto sia un Partial<RisultatoAbbinamento> con tipi corretti.
 */
function isValidPartialRisultato(obj: unknown): obj is Partial<RisultatoAbbinamento> {
  if (typeof obj !== "object" || obj === null) return false;
  const data = obj as Record<string, unknown>;

  if (data.piatto_riconosciuto !== undefined && typeof data.piatto_riconosciuto !== "string") return false;
  if (data.tipo_vino !== undefined && typeof data.tipo_vino !== "string") return false;
  if (data.spiegazione_semplice !== undefined && typeof data.spiegazione_semplice !== "string") return false;
  if (data.spiegazione_tecnica !== undefined && typeof data.spiegazione_tecnica !== "string") return false;
  if (data.confidence !== undefined && typeof data.confidence !== "number") return false;
  if (data.avviso_indicativo !== undefined && typeof data.avviso_indicativo !== "boolean") return false;
  if (data.esempi !== undefined && !Array.isArray(data.esempi)) return false;

  const validKeys: ReadonlyArray<keyof RisultatoAbbinamento> = [
    "piatto_riconosciuto",
    "confidence",
    "avviso_indicativo",
    "tipo_vino",
    "esempi",
    "spiegazione_semplice",
    "spiegazione_tecnica",
  ];
  return validKeys.some((key) => key in data);
}

/**
 * Estrae i campi presenti nel buffer tramite regex, per JSON parziali
 * che non possono essere completati aggiungendo solo '}'.
 */
function extractFieldsViaRegex(
  buffer: string
): Partial<RisultatoAbbinamento> {
  const result: Partial<RisultatoAbbinamento> = {};

  // Campi stringa
  for (const fieldName of STRING_FIELDS) {
    const regex = buildStringFieldRegex(fieldName);
    const match = regex.exec(buffer);
    if (match?.[1] !== undefined) {
      // Interpreta le escape sequences JSON (es. \\n → \n, \\" → ")
      try {
        const unescaped = JSON.parse(`"${match[1]}"`) as string;
        result[fieldName] = unescaped;
      } catch {
        result[fieldName] = match[1];
      }
    }
  }

  // Campo array: esempi
  const arrayMatch = ARRAY_FIELD_REGEX.exec(buffer);
  if (arrayMatch?.[1] !== undefined) {
    const rawContent = arrayMatch[1];
    // Estrai le singole stringhe dall'array parziale
    const itemRegex = /"((?:[^"\\]|\\.)*)"/g;
    const items: string[] = [];
    let itemMatch: RegExpExecArray | null;
    while ((itemMatch = itemRegex.exec(rawContent)) !== null) {
      if (itemMatch[1] !== undefined) {
        try {
          const unescaped = JSON.parse(`"${itemMatch[1]}"`) as string;
          items.push(unescaped);
        } catch {
          items.push(itemMatch[1]);
        }
      }
    }
    if (items.length > 0) {
      result.esempi = items;
    }
  }

  // Campo boolean: avviso_indicativo
  const boolMatch = BOOLEAN_FIELD_REGEX.exec(buffer);
  if (boolMatch?.[1] !== undefined) {
    result.avviso_indicativo = boolMatch[1] === "true";
  }

  // Campo number: confidence
  const numberMatch = NUMBER_FIELD_REGEX.exec(buffer);
  if (numberMatch?.[1] !== undefined) {
    const parsed = parseFloat(numberMatch[1]);
    if (!isNaN(parsed)) {
      result.confidence = parsed;
    }
  }

  return result;
}

/**
 * Tenta di parsare un buffer JSON parziale proveniente dallo streaming
 * e restituisce i campi di RisultatoAbbinamento già disponibili.
 *
 * Strategia (in ordine):
 * 1. JSON.parse(buffer)         — JSON completo e valido
 * 2. JSON.parse(buffer + '}')   — JSON troncato prima della chiusura
 * 3. Regex per ogni campo       — JSON ancora incompleto
 */
export function parsePartialRisultato(
  buffer: string
): Partial<RisultatoAbbinamento> {
  const trimmed = buffer.trim();

  if (!trimmed) {
    return {};
  }

  // Tentativo 1: JSON completo
  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (isValidPartialRisultato(parsed)) {
      return parsed;
    }
  } catch {
    // non è JSON valido completo, si prova oltre
  }

  // Tentativo 2: JSON troncato — aggiunge '}' di chiusura
  try {
    const parsed: unknown = JSON.parse(trimmed + "}");
    if (isValidPartialRisultato(parsed)) {
      return parsed;
    }
  } catch {
    // non è recuperabile con una sola '}', si procede con regex
  }

  // Tentativo 3: estrazione campo per campo tramite regex
  return extractFieldsViaRegex(trimmed);
}
