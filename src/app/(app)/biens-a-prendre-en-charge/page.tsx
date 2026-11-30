"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Building2, Clock3, Mail, MapPin, Phone, Search, ShieldCheck, X, Download, ExternalLink, Image as ImageIcon, Film } from "lucide-react";
import { CadreApplication } from "@/components/layout/CadreApplication";
import { chargerMediasDemande } from "@/lib/donnees/medias-demandes-demo";

type Statut = "Nouvelle" | "En cours" | "Clôturée";
type Demande = {
  id: string; nom: string; email: string; telephone: string; ville: string;
  quartier: string; typeBien: string; operation: string; description: string;
  statut: Statut; dateSoumission: string;
  medias?: { id: string; nom: string; type: string; taille: number }[];
  noteInterne?: string;
};
const CLE = "cofis_demandes_prise_en_charge_demo_v1";

function lire(valeurBrute: string | null): Demande[] {
  try {
    const valeur: unknown = JSON.parse(valeurBrute ?? "[]");
    if (!Array.isArray(valeur)) return [];
    return valeur.filter((item): item is Demande =>
      typeof item === "object" && item !== null &&
      typeof item.id === "string" && typeof item.nom === "string" &&
      typeof item.email === "string" && typeof item.telephone === "string" &&
      typeof item.ville === "string" && typeof item.quartier === "string" &&
      typeof item.typeBien === "string" && typeof item.operation === "string" &&
      typeof item.description === "string" &&
      (item.statut === "Nouvelle" || item.statut === "En cours" || item.statut === "Clôturée") &&
      typeof item.dateSoumission === "string"
    );
  } catch { return []; }
}
function abonnement(notifier: () => void) {
  window.addEventListener("storage", notifier);
  window.addEventListener("cofis-demandes-prise-en-charge-change", notifier);
  return () => {
    window.removeEventListener("storage", notifier);
    window.removeEventListener("cofis-demandes-prise-en-charge-change", notifier);
  };
}
function lireBrut(): string | null {
  if (typeof window === "undefined") return null;
  try { return window.localStorage.getItem(CLE) ?? "[]"; } catch { return "[]"; }
}
const dateLisible = (date: string) => {
  const valeur = new Date(date);
  return Number.isNaN(valeur.getTime()) ? "Date inconnue" : new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(valeur);
};

export default function DemandesPriseEnChargePage() {
  const brut = useSyncExternalStore(abonnement, lireBrut, () => null);
  const demandes = useMemo(() => lire(brut), [brut]);
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState<"Toutes" | Statut>("Toutes");
  const [selection, setSelection] = useState<Demande | null>(null);
  const [medias, setMedias] = useState<{ id: string; nom: string; type: string; taille: number; url: string }[] | null>(null);
  const [noteInterne, setNoteInterne] = useState("");
  const initialise = brut !== null;

  const selectionId = selection?.id;
  useEffect(() => {
    let actif = true;
    const urls: string[] = [];
    if (!selectionId) return;
    chargerMediasDemande(selectionId).then(fichiers => {
      if (!actif) return;
      const affichage = fichiers.map(fichier => {
        const url = URL.createObjectURL(fichier.fichier);
        urls.push(url);
        return { id: fichier.id, nom: fichier.nom, type: fichier.type, taille: fichier.taille, url };
      });
      setMedias(affichage);
    }).catch(() => {
      if (actif) setMedias([]);
    });
    return () => {
      actif = false;
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [selectionId]);

  const filtrees = useMemo(() => {
    const terme = recherche.trim().toLocaleLowerCase("fr");
    return demandes.filter(d => (!terme || [d.nom,d.email,d.telephone,d.ville,d.quartier,d.id,d.typeBien].some(v=>v.toLocaleLowerCase("fr").includes(terme))) && (filtre==="Toutes" || d.statut===filtre))
      .sort((a,b)=>b.dateSoumission.localeCompare(a.dateSoumission));
  }, [demandes,recherche,filtre]);

  function enregistrerNote(demande: Demande) {
    try {
      const misesAJour = demandes.map(d => d.id === demande.id ? { ...d, noteInterne: noteInterne.trim() } : d);
      localStorage.setItem(CLE, JSON.stringify(misesAJour));
      window.dispatchEvent(new Event("cofis-demandes-prise-en-charge-change"));
      setSelection({ ...demande, noteInterne: noteInterne.trim() });
    } catch { /* Le stockage local n’est pas disponible. */ }
  }

  function changerStatut(demande: Demande, statut: Statut) {
    try {
      localStorage.setItem(CLE, JSON.stringify(demandes.map(d=>d.id===demande.id?{...d,statut}:d)));
      window.dispatchEvent(new Event("cofis-demandes-prise-en-charge-change"));
      setSelection(null);
    } catch { /* Le stockage local n'est pas disponible. */ }
  }

  const compte = (statut: Statut) => demandes.filter(d=>d.statut===statut).length;
  function exporter() {
    const entetes = ["Référence","Nom","E-mail","Téléphone","Ville","Quartier","Type de bien","Projet","Description","Statut","Date de soumission","Note interne"];
    const lignes = demandes.map(d => [d.id,d.nom,d.email,d.telephone,d.ville,d.quartier,d.typeBien,d.operation,d.description,d.statut,d.dateSoumission,d.noteInterne ?? ""]);
    const csv = "\uFEFF" + [entetes,...lignes].map(l => l.map(v => '"' + String(v ?? "").replace(/"/g,'""') + '"').join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    const lien = document.createElement("a"); lien.href=url; lien.download="cofis-demandes-prise-en-charge.csv"; lien.click(); URL.revokeObjectURL(url);
  }

  return <CadreApplication>
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="mb-2 text-xs text-slate-400">Espace de travail / Relation client</p><h2 className="text-2xl font-bold tracking-tight text-slate-900">Biens à prendre en charge</h2><p className="mt-1 text-sm text-slate-500">Demandes des propriétaires souhaitant confier un bien à COFIS.</p></div>
        <div className="flex items-center gap-2"><button type="button" onClick={exporter} disabled={!demandes.length} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 disabled:opacity-40"><Download size={14}/> Exporter CSV</button><span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-semibold text-amber-800">Prototype · stockage local</span></div>
      </div>
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4"><div className="flex items-start gap-3"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-amber-800"/><div><p className="text-xs font-semibold text-amber-950">Suivi de démonstration uniquement</p><p className="mt-1 text-[11px] leading-5 text-amber-900">Les demandes sont conservées dans le navigateur utilisé pour les soumettre. Elles ne sont pas partagées entre appareils et ne sont pas transmises à COFIS. Une demande ne crée pas de fiche immeuble et ne publie aucune annonce.</p></div></div></div>
      <section className="grid gap-3 sm:grid-cols-3">
        {[{label:"Nouvelles",statut:"Nouvelle" as const,style:"bg-blue-50 text-blue-700"},{label:"En cours",statut:"En cours" as const,style:"bg-amber-50 text-amber-800"},{label:"Clôturées",statut:"Clôturée" as const,style:"bg-slate-100 text-slate-600"}].map(c=><article key={c.statut} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs text-slate-500">{c.label}</p><p className="mt-3 text-3xl font-semibold text-slate-950">{initialise?compte(c.statut):"—"}</p><span className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${c.style}`}>{c.label}</span></article>)}
      </section>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="relative min-w-0 flex-1 sm:max-w-sm"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={recherche} onChange={e=>setRecherche(e.target.value)} placeholder="Nom, téléphone, ville, type…" className="h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-xs outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"/></div>
          <select value={filtre} onChange={e=>setFiltre(e.target.value as typeof filtre)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700"><option value="Toutes">Tous les statuts</option><option>Nouvelle</option><option>En cours</option><option>Clôturée</option></select>
        </div>
        {!initialise?<p className="p-8 text-center text-xs text-slate-400">Chargement des demandes…</p>:filtrees.length===0?<div className="px-6 py-14 text-center"><Building2 size={28} className="mx-auto text-slate-300"/><p className="mt-4 text-sm font-semibold text-slate-700">Aucune demande à afficher</p><p className="mt-1 text-xs text-slate-400">Les demandes soumises depuis ce navigateur apparaîtront ici.</p></div>:<div className="divide-y divide-slate-100">{filtrees.map(d=><button type="button" key={d.id} onClick={()=>{setNoteInterne(d.noteInterne ?? "");setMedias(null);setSelection(d);}} className="flex w-full flex-col gap-3 px-5 py-4 text-left transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"><span className="min-w-0"><span className="flex flex-wrap items-center gap-2"><b className="text-sm text-slate-800">{d.nom}</b><span className="rounded-full bg-blue-50 px-2 py-1 text-[9px] font-semibold text-blue-700">{d.typeBien}</span><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] text-slate-600">{d.operation}</span></span><span className="mt-1 block truncate text-xs text-slate-500">{d.quartier ? d.quartier+", " : ""}{d.ville} · {d.telephone}</span><span className="mt-1 block text-[10px] text-slate-400">{dateLisible(d.dateSoumission)}{d.medias?.length ? " · " + d.medias.length + " pièce(s) jointe(s)" : ""}</span></span><span className={`self-start rounded-full px-2.5 py-1 text-[10px] font-semibold sm:self-center ${d.statut==="Nouvelle"?"bg-blue-50 text-blue-700":d.statut==="En cours"?"bg-amber-50 text-amber-800":"bg-slate-100 text-slate-600"}`}>{d.statut}</span></button>)}</div>}
      </section>
      {selection&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setSelection(null);}}><section role="dialog" aria-modal="true" aria-labelledby="titre-prise-en-charge" className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-widest text-blue-700">Dossier {selection.id}</p><h3 id="titre-prise-en-charge" className="mt-2 text-xl font-semibold text-slate-950">{selection.nom}</h3></div><button type="button" onClick={()=>setSelection(null)} aria-label="Fermer" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={18}/></button></div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2"><a href={"mailto:" + selection.email} className="flex items-center gap-2 text-sm text-blue-700 hover:underline"><Mail size={15} className="text-slate-400"/>{selection.email}<ExternalLink size={12}/></a><a href={"tel:" + selection.telephone.replace(/[^+\d]/g,"")} className="flex items-center gap-2 text-sm text-blue-700 hover:underline"><Phone size={15} className="text-slate-400"/>{selection.telephone}<ExternalLink size={12}/></a><p className="flex items-center gap-2 text-sm text-slate-700"><MapPin size={15} className="text-slate-400"/>{selection.quartier ? selection.quartier+", " : ""}{selection.ville}</p><p className="flex items-center gap-2 text-sm text-slate-700"><Building2 size={15} className="text-slate-400"/>{selection.typeBien} · {selection.operation}</p></div>
        {selection.description&&<div className="mt-5 rounded-xl bg-slate-50 p-4"><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Informations complémentaires</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{selection.description}</p></div>}
        <div className="mt-5 rounded-xl border border-slate-200 p-4"><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Photos et vidéos transmises</p>{medias===null?<p className="mt-2 text-xs text-slate-400">Chargement des fichiers…</p>:medias.length===0?<p className="mt-2 text-xs text-slate-400">Aucun fichier joint à cette demande.</p>:<ul className="mt-3 grid gap-3 sm:grid-cols-2">{medias.map(media=><li key={media.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">{media.type.startsWith("image/")?<a href={media.url} target="_blank" rel="noreferrer" className="block bg-slate-100"><Image src={media.url} alt={media.nom} width={640} height={360} unoptimized className="h-36 w-full object-cover"/></a>:media.type.startsWith("video/")?<video src={media.url} controls preload="metadata" className="h-36 w-full bg-slate-950 object-contain" aria-label={media.nom}/>:<div className="flex h-36 items-center justify-center bg-slate-50 text-slate-400"><ImageIcon size={28}/></div>}<div className="flex items-center justify-between gap-2 p-3"><span className="min-w-0"><span className="block truncate text-xs font-medium text-slate-700">{media.nom}</span><span className="text-[10px] text-slate-400">{media.type.startsWith("video/")?<Film size={11} className="mr-1 inline"/>:<ImageIcon size={11} className="mr-1 inline"/>}{media.type.startsWith("video/")?"Vidéo":"Photo"} · {(media.taille/1024/1024).toFixed(1)} Mo</span></span><a href={media.url} download={media.nom} className="shrink-0 text-xs font-semibold text-blue-700 hover:underline">Télécharger</a></div></li>)}</ul>}<p className="mt-3 text-[10px] leading-5 text-amber-700">Les pièces jointes sont enregistrées dans le stockage local de ce navigateur de démonstration, pas sur un serveur COFIS.</p></div>
        <div className="mt-5"><label htmlFor="note-interne" className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Note interne COFIS</label><textarea id="note-interne" rows={3} maxLength={1500} value={noteInterne} onChange={e=>setNoteInterne(e.target.value)} placeholder="Compte rendu d’appel, points à vérifier, prochaine étape…" className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-xs leading-5 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"/><p className="mt-1 text-[10px] text-slate-400">Note de suivi locale, visible uniquement dans ce navigateur de démonstration.</p><button type="button" onClick={()=>enregistrerNote(selection)} className="mt-2 rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-semibold text-slate-700 hover:bg-slate-50">Enregistrer la note</button></div>
        <p className="mt-5 flex items-center gap-2 text-[10px] text-slate-400"><Clock3 size={13}/> Soumise le {dateLisible(selection.dateSoumission)}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-2"><button type="button" onClick={()=>setSelection(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600">Fermer</button>{selection.statut!=="Clôturée"?<button type="button" onClick={()=>changerStatut(selection,selection.statut==="Nouvelle"?"En cours":"Clôturée")} className="rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800">{selection.statut==="Nouvelle"?"Prendre en charge":"Clôturer la demande"}</button>:<button type="button" onClick={()=>changerStatut(selection,"En cours")} className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-100">Réouvrir la demande</button>}</div>
      </section></div>}
    </div>
  </CadreApplication>;
}
