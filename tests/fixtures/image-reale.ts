// PNG 64×64 px generato via zlib: abbastanza grande da passare i filtri
// dimensionali dei modelli vision (Gemini 2.5 flash-lite rifiuta immagini <
// ~32px). Usato negli e2e live con OPENROUTER_API_KEY, per evitare 400
// "Provider returned error" sul fixture minimo.

const IMAGE_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAACNElEQVR4nNXOC0tTYQAG4PfXZFnZ1a7zfp1T951z" +
  "di6feSk1RVEUxbJEMYqKOru4rW1N3SYiRUREKCIiioiiKCre5s6f6Xe8zy94sJhxLaVdy+milXTxarpkLV26nirb" +
  "SJVvpiq2Ziu3Z6p2Zqp3p6v3kjX7ydqD7+7DRN1R3HMc85x8qz+NNpxFGs/D3ouQNxsU2YBy6VdyX9XcF835rDmf" +
  "fM5Hn/NBd97rzjvDmTScCdMZN50xM/fGyo1al6+s7IjMDsuLIXk+KM8G5Gm/POmTx73yqEcedsuDLrnfKfc65G67" +
  "3Hkut9vkVqvcbLE2mq31JmtNWquWCer9immCer9sGqDeLxkGqPeLug7q/T+fDur9X00H9f6P5gP1/reqgXr/S9VA" +
  "vf+pqKDe/1BUUO8XhALq/bwQoN7PCQHqfUZ4Qb1PiUZQ72dFA6j306IB1PukqAf1PiE8oN7HRR2o9zHhBvU+Ktyg" +
  "3keUWlDvw0oNqPdTajWo9yG1CtT7oFYJ6n3QVwHqfcBXDuq9Xy8H9d5vlIF6b5uloN7bVgmo97YsBvXebioC9d5+" +
  "5gL13m5+Cuq93fIE1Hu79TGo93bbI1Dv7RcPQb33tz8A9d7fUQjqfeBlIaj3wa77oN4Hu++Beh/quQvq/VTvHVDv" +
  "w323Qb2P9N8C9T46UADqfWywANT7+NBNUO8TwzdAvU+OXAf1fvp1Pqj3s6P5oN6n3l4D9T4zdhXU+7nxPFDv5yfy" +
  "QL1fmLzyH2n7uRoaeTKJAAAAAElFTkSuQmCC";

export const VALID_PNG_REAL = {
  name: "piatto_reale.png",
  mimeType: "image/png" as const,
  buffer: Buffer.from(IMAGE_BASE64, "base64"),
};
