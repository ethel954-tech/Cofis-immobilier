"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Check, Clock3, Mail, MapPin, Phone, Search, ShieldCheck, UserRound, X } from "lucide-react";
import { CadreApplication } from "@/components/layout/CadreApplication";

type StatutDemande = "En attente" | "Validée" | "Refusée";
type DemandeAcces = {
  id: string;
  profil: "proprietaire" | "locataire";
  nom: string;
  email: string;
  telephone: string;
  ville: string;
  precision: string;
  statut: StatutDemande;
  dateSoumission: string;
  dateDecision?: string;
};

const CLE_STOCKAGE = "cofis_demandes_acces_demo_v1";

function lireDemandes(valeurBrute: string | null): DemandeAcces[] {
  try {
    const valeur: unknown = JSON.parse(valeurBrute ?? "[]");
    if (!Array.isArray(valeur)) return [];
    return valeur.filter((item): item is DemandeAcces =>
      typeof item === "object" && item !== null &&
      typeof item.id === "string" &&
      (item.profil === "proprietaire" || item.profil === "locataire") &&
      typeof item.nom === "string" &&
      typeof item.email === "string" &&
      typeof item.telephone === "string" &&
      typeof item.ville === "string" &&
      typeof item.precision === "string" &&
      (item.statut === "En attente" || item.statut === "Validée" || item.statut === "Refusée") &&
      typeof item.dateSoumission === "string"
    );
  } catch {
    return [];
  }
}

function sAbonnerAuxDemandes(notifier: () => void) {
  window.addEventListener("storage", notifier);
  window.addEventListener("cofis-demandes-acces-change", notifier);
  return () => {
    window.removeEventListener("storage", notifier);
    window.removeEventListener("cofis-demandes-acces-change", notifier);
  };
}

function obtenirDemandesBrutes(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(CLE_STOCKAGE) ?? "[]";
  } catch {
    return "[]";
  }
}

const dateLisible = (valeur: string) => {
  const date = new Date(valeur);
  return Number.isNaN(date.getTime()) ? "Date inconnue" : new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(date);
};

export default function PageDemandesAcces() {
  const demandesBrutes = useSyncExternalStore(
    sAbonnerAuxDemandes,
    obtenirDemandesBrutes,
    () => null
  );
  const demandes = useMemo(() => lireDemandes(demandesBrutes), [demandesBrutes]);
  const initialise = demandesBrutes !== null;
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState<"Toutes" | StatutDemande>("Toutes");
  const [selection, setSelection] = useState<DemandeAcces | null>(null);

  const demandesFiltrees = useMemo(() => {
    const terme = recherche.trim().toLocaleLowerCase("fr");
    return demandes.filter((demande) => {
      const correspond = !terme || [demande.nom, demande.email, demande.telephone, demande.ville, demande.id].some((valeur) => valeur.toLocaleLowerCase("fr").includes(terme));
      return correspond && (filtre === "Toutes" || demande.statut === filtre);
    }).sort((a, b) => b.dateSoumission.localeCompare(a.dateSoumission));
  }, [demandes, recherche, filtre]);

  const enregistrer = (liste: DemandeAcces[]) => {
    try {
      localStorage.setItem(CLE_STOCKAGE, JSON.stringify(liste));
      window.dispatchEvent(new Event("cofis-demandes-acces-change"));
    } catch {
      /* La modification n'est pas persistée si le stockage est indisponible. */
    }
  };

  const changerStatut = (demande: DemandeAcces, statut: Exclude<StatutDemande, "En attente">) => {
    const miseAJour = demandes.map((element) => element.id === demande.id ? { ...element, statut, dateDecision: new Date().toISOString() } : element);
    enregistrer(miseAJour);
    setSelection(null);
  };

  const enAttente = demandes.filter((demande) => demande.statut === "En attente").length;
  const validees = demandes.filter((demande) => demande.statut === "Validée").length;
  const refusees = demandes.filter((demande) => demande.statut === "Refusée").length;

  return (
    <CadreApplication>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs text-slate-400">Espace de travail / Administration</p>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Demandes d’accès clients</h2>
            <p className="mt-1 text-sm text-slate-500">Consultez les demandes des propriétaires et des locataires.</p>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-semibold text-amber-800">Prototype · stockage local</span>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-amber-800"/><div><p className="text-xs font-semibold text-amber-950">Validation de démonstration uniquement</p><p className="mt-1 text-[11px] leading-5 text-amber-900">Les demandes sont stockées dans le navigateur qui les a soumises. Cette page ne reçoit donc pas les demandes d’autres appareils. Valider ou refuser ici modifie uniquement le statut local : aucun compte n’est créé, aucun e-mail n’est envoyé et aucun accès n’est accordé.</p></div></div>
        </div>

        <section className="grid gap-3 sm:grid-cols-3">
          {[{titre:"En attente",valeur:enAttente,icone:Clock3,style:"bg-amber-50 text-amber-800"},{titre:"Validées",valeur:validees,icone:Check,style:"bg-emerald-50 text-emerald-700"},{titre:"Refusées",valeur:refusees,icone:X,style:"bg-slate-100 text-slate-600"}].map((carte)=><article key={carte.titre} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center justify-between"><span className="text-xs font-medium text-slate-500">{carte.titre}</span><span className={`flex h-9 w-9 items-center justify-center rounded-xl ${carte.style}`}><carte.icone size={17}/></span></div><p className="mt-4 text-3xl font-semibold text-slate-950">{initialise?carte.valeur:"—"}</p></article>)}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="relative min-w-0 flex-1 sm:max-w-sm"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={recherche} onChange={(e)=>setRecherche(e.target.value)} placeholder="Rechercher un nom, e-mail, ville…" className="h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-xs outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"/></div>
            <select value={filtre} onChange={(e)=>setFiltre(e.target.value as typeof filtre)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-blue-500"><option value="Toutes">Tous les statuts</option><option value="En attente">En attente</option><option value="Validée">Validées</option><option value="Refusée">Refusées</option></select>
          </div>
          {!initialise?<p className="p-8 text-center text-xs text-slate-400">Chargement des demandes…</p>:demandesFiltrees.length===0?<div className="px-6 py-14 text-center"><UserRound size={28} className="mx-auto text-slate-300"/><p className="mt-4 text-sm font-semibold text-slate-700">Aucune demande à afficher</p><p className="mt-1 text-xs text-slate-400">{demandes.length===0?"Les demandes envoyées depuis ce même navigateur apparaîtront ici.":"Essayez de modifier votre recherche ou votre filtre."}</p></div>:<div className="divide-y divide-slate-100">{demandesFiltrees.map((demande)=><button type="button" key={demande.id} onClick={()=>setSelection(demande)} className="flex w-full flex-col gap-3 px-5 py-4 text-left transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"><span className="min-w-0"><span className="flex flex-wrap items-center gap-2"><b className="text-sm text-slate-800">{demande.nom}</b><span className="rounded-full bg-blue-50 px-2 py-1 text-[9px] font-semibold text-blue-700">{demande.profil==="proprietaire"?"Propriétaire":"Locataire"}</span></span><span className="mt-1 block truncate text-xs text-slate-500">{demande.email} · {demande.ville}</span><span className="mt-1 block text-[10px] text-slate-400">{dateLisible(demande.dateSoumission)}</span></span><span className={`self-start rounded-full px-2.5 py-1 text-[10px] font-semibold sm:self-center ${demande.statut==="En attente"?"bg-amber-50 text-amber-800":demande.statut==="Validée"?"bg-emerald-50 text-emerald-700":"bg-slate-100 text-slate-600"}`}>{demande.statut}</span></button>)}</div>}
        </section>
        {selection&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" role="presentation" onMouseDown={(e)=>{if(e.target===e.currentTarget)setSelection(null);}}><section role="dialog" aria-modal="true" aria-labelledby="titre-demande" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-widest text-blue-700">Dossier {selection.id}</p><h3 id="titre-demande" className="mt-2 text-xl font-semibold text-slate-950">{selection.nom}</h3><p className="mt-1 text-xs text-slate-500">{selection.profil==="proprietaire"?"Demande propriétaire":"Demande locataire"}</p></div><button type="button" onClick={()=>setSelection(null)} aria-label="Fermer" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={18}/></button></div><div className="mt-6 space-y-4">{[{I:Mail,v:selection.email},{I:Phone,v:selection.telephone},{I:MapPin,v:selection.ville}].map(({I,v})=><div key={v} className="flex items-center gap-3 text-sm text-slate-700"><I size={16} className="text-slate-400"/>{v}</div>)}</div>{selection.precision&&<div className="mt-5 rounded-xl bg-slate-50 p-4"><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Précisions</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{selection.precision}</p></div>}<p className="mt-5 text-[10px] text-slate-400">Soumise le {dateLisible(selection.dateSoumission)}</p><div className="mt-6 flex flex-wrap justify-end gap-2"><button type="button" onClick={()=>setSelection(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600">Fermer</button>{selection.statut==="En attente"&&<><button type="button" onClick={()=>changerStatut(selection,"Refusée")} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">Refuser</button><button type="button" onClick={()=>changerStatut(selection,"Validée")} className="rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800">Marquer comme validée</button></>}</div></section></div>}
      </div>
    </CadreApplication>
  );
}
