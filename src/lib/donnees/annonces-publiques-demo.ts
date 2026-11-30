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
  "yaoundé": { latitude: 3.848, longitude: 11.502 },
  "douala": { latitude: 4.051, longitude: 9.767 },
  "kribi": { latitude: 2.94, longitude: 9.91 }
};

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
      item.statut === "Publiée"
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
    const categorie = annonce.categorie;
    if (!["Terrain", "Maison", "Appartement", "Immeuble"].includes(categorie)) return [];
    if (annonce.operation !== "Vente" && annonce.operation !== "Location") return [];
    const centre = centresVille[annonce.ville.trim().toLocaleLowerCase("fr")];
    if (!centre) return [];
    const image = annonce.imageUrl.startsWith("https://") ? annonce.imageUrl : "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85";
    return [{
      id: annonce.id,
      titre: annonce.titre,
      categorie: categorie as BienPublic["categorie"],
      operation: annonce.operation as BienPublic["operation"],
      ville: annonce.ville,
      quartier: annonce.quartier || "Secteur à préciser",
      detail: annonce.caracteristiques || "Informations complémentaires sur demande",
      prix: annonce.prixIndicatif || "Sur demande",
      image,
      description: annonce.description || "Informations complémentaires disponibles auprès de COFIS.",
      surface: annonce.caracteristiques || "À confirmer",
      pieces: annonce.caracteristiques || "À confirmer",
      images: [image, image, image],
      localisationApproximative: centre,
      demo: true
    }];
  });
}
