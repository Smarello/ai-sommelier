export type RisultatoAbbinamento = {
  piatto_riconosciuto: string;
  confidence: number;
  avviso_indicativo: boolean;
  tipo_vino: string;
  esempi: string[];
  spiegazione_semplice: string;
  spiegazione_tecnica: string;
};
