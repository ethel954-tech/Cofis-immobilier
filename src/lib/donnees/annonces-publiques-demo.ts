"use client";

import type { BienPublic } from "@/lib/donnees/catalogue-public";

const CLE = "cofis_annonces_preparation_demo_v1";
const EVENEMENT = "cofis-annonces-change";

type AnnonceLocale = {
  id: string;
  titre: string;
  categorie: string;
  operation: string;
  ville: string;
  quartier: string;
  description: string;
  caracteristiques: string;
  prixIndicatif: string;
  imageUrl: string;
  statut: string;
};

const centresVille: Record<string, { latitude: number; longitude: number }> = {
  yaounde: { latitude: 3.848, longitude: 11.502 },
  douala: { latitude: 4.051, longitude: 9.767 },
  kribi: { latitude: 2.94, longitude: 9.91 }
};

function normaliser(valeur: string): string {
  return valeur.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLocaleLowerCase("fr");
}

function centreVille(ville: string) {
  const valeur = normaliser(ville);
  const cle = Object.keys(centresVille).find((nom) => valeur === nom || valeur.startsWith(nom + ",") || valeur.startsWith(nom + " "));
  return cle ? centresVille[cle] : undefined;
}

function lireAnnonces(): AnnonceLocale[] {
  if (typeof window === "undefined") return [];
  try {
    const valeur: unknown = JSON.parse(window.localStorage.getItem(CLE) ?? "[]");
    if (!Array.isArray(valeur)) return [];
    return valeur.filter((item): item is AnnonceLocale =>
      !!item && typeof item === "object" &&
      typeof item.id === "string" && typeof item.titre === "string" &&
      typeof item.categorie === "string" && typeof item.operation === "string" &&
      typeof item.ville === "string" && typeof item.quartier === "string" &&
      typeof item.description === "string" && typeof item.caracteristiques === "string" &&
      typeof item.prixIndicatif === "string" && typeof item.imageUrl === "string" &&
      normaliser(item.statut ?? "") === "publiee"
    );
  } catch {
    return [];
  }
}

export function abonnementAnnoncesPubliques(notifier: () => void) {
  window.addEventListener("storage", notifier);
  window.addEventListener(EVENEMENT, notifier);
  return () => {
    window.removeEventListener("storage", notifier);
    window.removeEventListener(EVENEMENT, notifier);
  };
}

export function instantaneAnnoncesPubliques(): string {
  try { return window.localStorage.getItem(CLE) ?? "[]"; }
  catch { return "[]"; }
}

export function lireBiensPublies(): BienPublic[] {
  return lireAnnonces().flatMap((annonce) => {
    const categorie = annonce.categorie.trim();
    const operation = annonce.operation.trim();
    if (!["Terrain", "Maison", "Appartement", "Immeuble"].includes(categorie)) return [];
    if (operation !== "Vente" && operation !== "Location") return [];
    const centre = centreVille(annonce.ville);
    if (!centre) return [];
    const image = annonce.imageUrl.trim().startsWith("https://")
      ? annonce.imageUrl.trim()
      : "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85";
    return [{
      id: annonce.id,
      titre: annonce.titre,
      categorie: categorie as BienPublic["categorie"],
      operation: operation as BienPublic["operation"],
      ville: annonce.ville.trim(),
      quartier: annonce.quartier.trim() || "Secteur à préciser",
      detail: annonce.caracteristiques.trim() || "Informations complémentaires sur demande",
      prix: annonce.prixIndicatif.trim() || "Sur demande",
      image,
      description: annonce.description.trim() || "Informations complémentaires disponibles auprès de COFIS.",
      surface: annonce.caracteristiques.trim() || "À confirmer",
      pieces: annonce.caracteristiques.trim() || "À confirmer",
      images: [image, image, image],
      localisationApproximative: centre,
      demo: true
    }];
  });
}
