import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "COFIS Immobilier",
    template: "%s | COFIS Immobilier"
  },
  description: "Découvrez les biens immobiliers présentés par COFIS IMMOBILIER : terrains, maisons, appartements, vente, location et gestion de patrimoine au Cameroun."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
