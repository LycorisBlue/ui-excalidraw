import "@excalidraw/excalidraw/index.css"; // requis par Excalidraw
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Excalidraw SaaS" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
