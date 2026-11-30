"use client";

import { useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import { Plus, Search, Pencil, Archive, ClipboardList, ShieldCheck, X, Save, Download } from "lucide-react";
import { CadreApplication } from "@/components/layout/CadreApplication";

type StatutAnnonce = "Brouillon" | "À valider" | "Archivée";
type Operation = "Vente" | "Location" | "Gestion locative";
type Categorie = "Terrain" | "Maison" | "Appartement" | "Immeuble" | "Local commercial" | "Autre";
type Annonce = {
  id: string; titre: string; categorie: Categorie; operation: Operation; ville: string;
  quartier: string; description: string; caracteristiques: string; prixIndicatif: string;
  imageUrl: string; statut: StatutAnnonce; referenceDemande: string; creeLe: string; modifieLe: string;
};
const CLE = "cofis_annonces_preparation_demo_v1";
const VIDE: Omit<Annonce, "id" | "creeLe" | "modifieLe"> = {
  titre: "", categorie: "Maison", operation: "Vente", ville: "", quartier: "",
  description: "", caracteristiques: "", prixIndicatif: "", imageUrl: "",
  statut: "Brouillon", referenceDemande: ""
};
function lire(valeurBrute: string | null): Annonce[] {
  try {
    const valeur: unknown = JSON.parse(valeurBrute ?? "[]");
    if (!Array.isArray(valeur)) return [];
    return valeur.filter((v): v is Annonce => !!v && typeof v.id === "string" &&
      typeof v.titre === "string" && typeof v.ville === "string" &&
      (v.statut === "Brouillon" || v.statut === "À valider" || v.statut === "Archivée"));
  } catch { return []; }
}
function abonnement(notifier: () => void) {
  window.addEventListener("storage", notifier);
  window.addEventListener("cofis-annonces-change", notifier);
  return () => {
    window.removeEventListener("storage", notifier);
    window.removeEventListener("cofis-annonces-change", notifier);
  };
}
function lireBrut(): string | null {
  if (typeof window === "undefined") return null;
  try { return window.localStorage.getItem(CLE) ?? "[]"; } catch { return "[]"; }
}
const champ = "mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100";
const etiquette = "block text-xs font-semibold text-slate-700";

export default function AnnoncesPage() {
  const brut = useSyncExternalStore(abonnement, lireBrut, () => null);
  const annonces = useMemo(() => lire(brut), [brut]);
  const pret = brut !== null;
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState<"Toutes" | StatutAnnonce>("Toutes");
  const [edition, setEdition] = useState<Annonce | null>(null);
  const [modalOuvert, setModalOuvert] = useState(false);
  const [formulaire, setFormulaire] = useState(VIDE);
  const [erreur, setErreur] = useState("");

  function persister(liste: Annonce[]) {
    try { localStorage.setItem(CLE, JSON.stringify(liste)); window.dispatchEvent(new Event("cofis-annonces-change")); setErreur(""); return true; }
    catch { setErreur("Impossible d’enregistrer les données dans ce navigateur."); return false; }
  }
  function ouvrir(annonce?: Annonce) {
    setModalOuvert(true);
    setEdition(annonce ?? null);
    setFormulaire(annonce ? {
      titre: annonce.titre, categorie: annonce.categorie, operation: annonce.operation,
      ville: annonce.ville, quartier: annonce.quartier, description: annonce.description,
      caracteristiques: annonce.caracteristiques, prixIndicatif: annonce.prixIndicatif,
      imageUrl: annonce.imageUrl, statut: annonce.statut, referenceDemande: annonce.referenceDemande
    } : { ...VIDE });
    setErreur("");
  }
  function enregistrer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const maintenant = new Date().toISOString();
    const element: Annonce = {
      ...formulaire, titre: formulaire.titre.trim(), ville: formulaire.ville.trim(),
      quartier: formulaire.quartier.trim(), description: formulaire.description.trim(),
      caracteristiques: formulaire.caracteristiques.trim(), prixIndicatif: formulaire.prixIndicatif.trim(),
      imageUrl: formulaire.imageUrl.trim(), referenceDemande: formulaire.referenceDemande.trim(),
      id: edition?.id ?? `ANN-DEMO-${Date.now()}`,
      creeLe: edition?.creeLe ?? maintenant, modifieLe: maintenant
    };
    const liste = edition ? annonces.map(a => a.id === edition.id ? element : a) : [element, ...annonces];
    if (persister(liste)) { setEdition(null); setModalOuvert(false); }
  }
  const filtrees = useMemo(() => {
    const terme = recherche.trim().toLocaleLowerCase("fr");
    return annonces.filter(a => (filtre === "Toutes" || a.statut === filtre) &&
      [a.titre,a.ville,a.quartier,a.id,a.referenceDemande,a.categorie].some(v => v.toLocaleLowerCase("fr").includes(terme)))
      .sort((a,b) => b.modifieLe.localeCompare(a.modifieLe));
  }, [annonces,recherche,filtre]);
  function exporter() {
    const entetes = ["Référence","Titre","Catégorie","Opération","Ville","Quartier","Statut","Référence demande","Prix indicatif"];
    const lignes = annonces.map(a => [a.id,a.titre,a.categorie,a.operation,a.ville,a.quartier,a.statut,a.referenceDemande,a.prixIndicatif]);
    const csv = [entetes,...lignes].map(l => l.map(v => `"${String(v ?? "").replace(/"/g,'""')}"`).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}));
    const lien = document.createElement("a"); lien.href=url; lien.download="cofis-annonces-preparation.csv"; lien.click(); URL.revokeObjectURL(url);
  }
  const compte = (s: StatutAnnonce) => annonces.filter(a=>a.statut===s).length;
  return <CadreApplication><div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 text-xs text-slate-400">Espace de travail / Catalogue</p><h2 className="text-2xl font-bold tracking-tight text-slate-900">Préparation des annonces</h2><p className="mt-1 text-sm text-slate-500">Constituez les fiches des biens confiés à COFIS avant leur validation.</p></div><div className="flex gap-2"><button onClick={exporter} disabled={!annonces.length} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 disabled:opacity-40"><Download size={15}/> Exporter</button><button onClick={()=>ouvrir()} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-800"><Plus size={16}/> Nouvelle fiche</button></div></div>
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4"><div className="flex gap-3"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-amber-800"/><div><p className="text-xs font-semibold text-amber-950">Registre de préparation — démonstration locale</p><p className="mt-1 text-[11px] leading-5 text-amber-900">Ces fiches ne sont pas publiées sur le site public. Le statut « À valider » signifie qu’une revue COFIS reste nécessaire. Les données et liens médias sont conservés dans ce navigateur uniquement.</p></div></div></div>
    <div className="grid gap-3 sm:grid-cols-3">{[{s:"Brouillon" as const,c:"bg-slate-100 text-slate-700"},{s:"À valider" as const,c:"bg-blue-50 text-blue-700"},{s:"Archivée" as const,c:"bg-amber-50 text-amber-800"}].map(x=><article key={x.s} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs text-slate-500">{x.s}</p><p className="mt-2 text-3xl font-semibold text-slate-950">{pret?compte(x.s):"—"}</p><span className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${x.c}`}>{x.s}</span></article>)}</div>
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row"><div className="relative min-w-0 flex-1 sm:max-w-sm"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={recherche} onChange={e=>setRecherche(e.target.value)} placeholder="Titre, ville, référence…" className="h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-xs outline-none focus:border-blue-500"/></div><select value={filtre} onChange={e=>setFiltre(e.target.value as typeof filtre)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs"><option value="Toutes">Tous les statuts</option><option>Brouillon</option><option>À valider</option><option>Archivée</option></select></div>
    {!pret?<p className="p-8 text-center text-xs text-slate-400">Chargement…</p>:!filtrees.length?<div className="px-6 py-14 text-center"><ClipboardList size={30} className="mx-auto text-slate-300"/><p className="mt-4 text-sm font-semibold text-slate-700">Aucune fiche à afficher</p><p className="mt-1 text-xs text-slate-400">Créez une fiche de préparation à partir des informations vérifiées par l’équipe.</p><button onClick={()=>ouvrir()} className="mt-5 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white">Créer une fiche</button></div>:<div className="divide-y divide-slate-100">{filtrees.map(a=><article key={a.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-semibold text-slate-800">{a.titre}</h3><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-semibold text-slate-600">{a.categorie}</span><span className="rounded-full bg-blue-50 px-2 py-1 text-[9px] font-semibold text-blue-700">{a.operation}</span></div><p className="mt-1 text-xs text-slate-500">{a.quartier ? a.quartier+", " : ""}{a.ville} · {a.id}</p>{a.referenceDemande&&<p className="mt-1 text-[10px] text-slate-400">Demande liée : {a.referenceDemande}</p>}</div><div className="flex items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${a.statut==="À valider"?"bg-blue-50 text-blue-700":a.statut==="Archivée"?"bg-amber-50 text-amber-800":"bg-slate-100 text-slate-600"}`}>{a.statut}</span><button onClick={()=>ouvrir(a)} aria-label={`Modifier ${a.titre}`} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"><Pencil size={15}/></button>{a.statut!=="Archivée"&&<button onClick={()=>persister(annonces.map(x=>x.id===a.id?{...x,statut:"Archivée" as const,modifieLe:new Date().toISOString()}:x))} aria-label={`Archiver ${a.titre}`} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-700"><Archive size={15}/></button>}</div></article>)}</div>}</section>
    {modalOuvert?<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setModalOuvert(false);}}><section role="dialog" aria-modal="true" aria-labelledby="titre-form-annonce" className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between"><div><p className="text-[10px] font-bold uppercase tracking-widest text-blue-700">Fiche interne COFIS</p><h3 id="titre-form-annonce" className="mt-2 text-xl font-semibold">{edition?"Modifier la fiche":"Nouvelle fiche de préparation"}</h3></div><button onClick={()=>setModalOuvert(false)} aria-label="Fermer" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={18}/></button></div>
    <form onSubmit={enregistrer} className="mt-6 space-y-4"><label className={etiquette}>Titre de présentation *<input required minLength={3} maxLength={120} value={formulaire.titre} onChange={e=>setFormulaire({...formulaire,titre:e.target.value})} className={champ}/></label><div className="grid gap-4 sm:grid-cols-2"><label className={etiquette}>Catégorie<select value={formulaire.categorie} onChange={e=>setFormulaire({...formulaire,categorie:e.target.value as Categorie})} className={champ}>{["Terrain","Maison","Appartement","Immeuble","Local commercial","Autre"].map(v=><option key={v}>{v}</option>)}</select></label><label className={etiquette}>Projet<select value={formulaire.operation} onChange={e=>setFormulaire({...formulaire,operation:e.target.value as Operation})} className={champ}>{["Vente","Location","Gestion locative"].map(v=><option key={v}>{v}</option>)}</select></label></div><div className="grid gap-4 sm:grid-cols-2"><label className={etiquette}>Ville *<input required maxLength={100} value={formulaire.ville} onChange={e=>setFormulaire({...formulaire,ville:e.target.value})} className={champ}/></label><label className={etiquette}>Quartier / secteur<input maxLength={120} value={formulaire.quartier} onChange={e=>setFormulaire({...formulaire,quartier:e.target.value})} className={champ}/></label></div><label className={etiquette}>Description<textarea rows={4} maxLength={2000} value={formulaire.description} onChange={e=>setFormulaire({...formulaire,description:e.target.value})} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"/></label><label className={etiquette}>Caractéristiques / surface<input maxLength={240} value={formulaire.caracteristiques} onChange={e=>setFormulaire({...formulaire,caracteristiques:e.target.value})} className={champ} placeholder="Ex. 500 m², 4 chambres…"/></label><label className={etiquette}>Prix indicatif (texte libre, facultatif)<input maxLength={100} value={formulaire.prixIndicatif} onChange={e=>setFormulaire({...formulaire,prixIndicatif:e.target.value})} className={champ} placeholder="Ex. Sur demande"/></label><label className={etiquette}>URL d’image (facultatif)<input type="url" value={formulaire.imageUrl} onChange={e=>setFormulaire({...formulaire,imageUrl:e.target.value})} className={champ} placeholder="https://…"/></label><label className={etiquette}>Référence de la demande propriétaire (facultatif)<input maxLength={100} value={formulaire.referenceDemande} onChange={e=>setFormulaire({...formulaire,referenceDemande:e.target.value})} className={champ} placeholder="PRISE-DEMO-…"/></label><div className="grid gap-4 sm:grid-cols-2"><label className={etiquette}>État de préparation<select value={formulaire.statut} onChange={e=>setFormulaire({...formulaire,statut:e.target.value as StatutAnnonce})} className={champ}><option>Brouillon</option><option>À valider</option><option>Archivée</option></select></label><div className="rounded-xl bg-slate-50 p-3 text-[10px] leading-5 text-slate-500">« À valider » ne déclenche aucune publication. La mise en ligne reste une action distincte, non connectée dans ce prototype.</div></div>{erreur&&<p role="alert" className="text-xs text-rose-700">{erreur}</p>}<div className="flex justify-end gap-2 pt-2"><button type="button" onClick={()=>setModalOuvert(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600">Annuler</button><button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white"><Save size={15}/> Enregistrer la fiche</button></div></form></section></div>:null}
  </div></CadreApplication>;
}
