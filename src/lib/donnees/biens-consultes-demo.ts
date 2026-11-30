"use client";

const CLE = "cofis_biens_consultes_demo_v1";
const EVENEMENT = "cofis-recents-change";
const LIMITE = 12;

export function abonnementRecents(notifier: () => void) {
  window.addEventListener("storage", notifier);
  window.addEventListener(EVENEMENT, notifier);
  return () => {
    window.removeEventListener("storage", notifier);
    window.removeEventListener(EVENEMENT, notifier);
  };
}

export function instantaneRecents(): string {
  try { return window.localStorage.getItem(CLE) ?? "[]"; }
  catch { return "[]"; }
}

export function lireRecents(instantane: string): string[] {
  try {
    const valeur: unknown = JSON.parse(instantane);
    return Array.isArray(valeur) ? valeur.filter((id): id is string => typeof id === "string").slice(0, LIMITE) : [];
  } catch { return []; }
}

export function ajouterBienConsulte(id: string) {
  const actuels = lireRecents(instantaneRecents());
  const suivants = [id, ...actuels.filter(item => item !== id)].slice(0, LIMITE);
  try {
    window.localStorage.setItem(CLE, JSON.stringify(suivants));
    window.dispatchEvent(new Event(EVENEMENT));
  } catch {
    // L'historique reste facultatif si le stockage du navigateur est indisponible.
  }
}
