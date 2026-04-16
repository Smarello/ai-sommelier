import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AiSommelier",
  description: "Il tuo sommelier AI personale",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it">
      <body className="antialiased">{children}</body>
    </html>
  );
}
