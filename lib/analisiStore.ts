// client-only — questo modulo non può essere usato in server components
// perché mantiene stato in memoria e contiene oggetti File non serializzabili.

interface AnalisiInput {
  file: File | null;
  text: string;
}

let currentFile: File | null = null;
let currentText: string = "";

export function setAnalisiInput(file: File | null, text: string): void {
  currentFile = file;
  currentText = text;
}

export function getAnalisiInput(): AnalisiInput {
  return { file: currentFile, text: currentText };
}
