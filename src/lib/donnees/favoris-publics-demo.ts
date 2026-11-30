"use client";

const CLE = "cofis_biens_favoris_demo_v1";
const EVENEMENT = "cofis-favoris-change";

export function abonnementFavoris(notifier: () => void) {
  window.addEventListener("storage", notifier);
  window.addEventListener(EVENEMENT, notifier);
  return () => {
    window.removeEventListener("storage", notifier);
    window.removeEventListener(EVENEMENT, notifier);
  };
}

export function instantaneFavoris(): string {
  try { return window.localStorage.getItem(CLE) ?? "[]"; }
  catch { return "[]"; }
}

export function lireFavoris(instantane: string): string[] {
  try {
    const valeur: unknown = JSON.parse(instantane);
    return Array.isArray(valeur) ? valeur.filter((id): id is string => typeof id === "string") : [];
  } catch { return []; }
}

export function basculerFavori(id: string): string[] {
  const favoris = lireFavoris(instantaneFavoris());
  const suivants = favoris.includes(id) ? favoris.filter(item => item !== id) : [...favoris, id];
  try {
    window.localStorage.setItem(CLE, JSON.stringify(suivants));
    window.dispatchEvent(new Event(EVENEMENT));
  } catch {
    return favoris;
  }
  return suivants;
}
