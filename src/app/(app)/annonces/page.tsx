"use client";

import { useEffect, useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import { Plus, Search, Pencil, Archive, ClipboardList, ShieldCheck, X, Save, Download, Eye, Copy, Link2, RotateCcw, Send, Film, Image as ImageIcon } from "lucide-react";
import Image from "next/image";
import { chargerMediasDemande } from "@/lib/donnees/medias-demandes-demo";
import { CadreApplication } from "@/components/layout/CadreApplication";

type StatutAnnonce = "Brouillon" | "À valider" | "Publiée" | "Archivée";
type Operation = "Vente" | "Location" | "Gestion locative" | "À déterminer";
type Categorie = "Terrain" | "Maison" | "Appartement" | "Immeuble" | "Local commercial" | "Autre";
type Annonce = {
  id: string; titre: string; categorie: Categorie; operation: Operation; ville: string;
  quartier: string; description: string; caracteristiques: string; prixIndicatif: string;
  imageUrl: string; statut: StatutAnnonce; referenceDemande: string; creeLe: string; modifieLe: string;
};
const CLE = "cofis_annonces_preparation_demo_v1";
const VIDE: Omit<Annonce, "id" | "creeLe" | "modifieLe"> = {
  titre: "", categorie: "Maison", operation: "À déterminer", ville: "", quartier: "",
  description: "", caracteristiques: "", prixIndicatif: "", imageUrl: "",
  statut: "Brouillon", referenceDemande: ""
};
function lire(valeurBrute: string | null): Annonce[] {
  try {
    const valeur: unknown = JSON.parse(valeurBrute ?? "[]");
    if (!Array.isArray(valeur)) return [];
    return valeur.filter((v): v is Annonce => !!v && typeof v.id === "string" &&
      typeof v.titre === "string" && typeof v.ville === "string" &&
      (v.statut === "Brouillon" || v.statut === "À valider" || v.statut === "Publiée" || v.statut === "Archivée"));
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
  const [filtreOperation, setFiltreOperation] = useState<"Toutes" | Operation>("Toutes");
  const [filtreCategorie, setFiltreCategorie] = useState<"Toutes" | Categorie>("Toutes");
  const [edition, setEdition] = useState<Annonce | null>(null);
  const [apercu, setApercu] = useState<Annonce | null>(null);
  const [mediasApercu, setMediasApercu] = useState<{id:string;nom:string;type:string;taille:number;url:string}[] | null>(null);
  const [demandesDisponibles, setDemandesDisponibles] = useState<{id:string;nom:string;ville:string;quartier:string;typeBien:string;operation:string;description:string}[]>([]);
  const [modalOuvert, setModalOuvert] = useState(false);
  const [formulaire, setFormulaire] = useState(VIDE);
  const [erreur, setErreur] = useState("");

  function ouvrirApercu(annonce: Annonce) {
    setMediasApercu(null);
    setApercu(annonce);
  }

  useEffect(() => {
    const reference = apercu?.referenceDemande;
    if (!reference) return;
    let actif = true;
    const urls: string[] = [];
    chargerMediasDemande(reference).then(fichiers => {
      if (!actif) return;
      setMediasApercu(fichiers.map(fichier => {
        const url = URL.createObjectURL(fichier.fichier);
        urls.push(url);
        return { id:fichier.id, nom:fichier.nom, type:fichier.type, taille:fichier.taille, url };
      }));
    }).catch(() => { if (actif) setMediasApercu([]); });
    return () => {
      actif = false;
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [apercu?.id, apercu?.referenceDemande]);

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
    try {
      const brutDemandes: unknown = JSON.parse(localStorage.getItem("cofis_demandes_prise_en_charge_demo_v1") ?? "[]");
      setDemandesDisponibles(Array.isArray(brutDemandes) ? brutDemandes.filter((d): d is {id:string;nom:string;ville:string;quartier:string;typeBien:string;operation:string;description:string} => !!d && typeof d.id==="string" && typeof d.nom==="string" && typeof d.ville==="string" && typeof d.quartier==="string" && typeof d.typeBien==="string" && typeof d.operation==="string" && typeof d.description==="string") : []);
    } catch { setDemandesDisponibles([]); }
  }
  function importerDemande(id: string) {
    const demande = demandesDisponibles.find(d => d.id === id);
    if (!demande) return;
    const categories: Categorie[] = ["Terrain","Maison","Appartement","Immeuble","Local commercial","Autre"];
    const operations: Operation[] = ["Vente","Location","Gestion locative","À déterminer"];
    setFormulaire(prev => ({
      ...prev,
      titre: prev.titre || demande.typeBien + " — " + demande.ville,
      categorie: categories.includes(demande.typeBien as Categorie) ? demande.typeBien as Categorie : "Autre",
      operation: operations.includes(demande.operation as Operation) ? demande.operation as Operation : "Vente",
      ville: demande.ville, quartier: demande.quartier, description: demande.description,
      referenceDemande: demande.id
    }));
  }
  function changerStatut(annonce: Annonce, statut: StatutAnnonce) {
    const maintenant = new Date().toISOString();
    persister(annonces.map(a => a.id === annonce.id ? {...a, statut, modifieLe: maintenant} : a));
    setApercu(prev => prev?.id === annonce.id ? {...annonce, statut, modifieLe: maintenant} : prev);
  }
  function dupliquer(annonce: Annonce) {
    const maintenant = new Date().toISOString();
    const copie = {...annonce, id:"ANN-DEMO-" + Date.now(), titre:annonce.titre + " (copie)", statut:"Brouillon" as const, creeLe:maintenant, modifieLe:maintenant};
    if (persister([copie,...annonces])) setApercu(null);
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
      (filtreOperation === "Toutes" || a.operation === filtreOperation) &&
      (filtreCategorie === "Toutes" || a.categorie === filtreCategorie) &&
      [a.titre,a.ville,a.quartier,a.id,a.referenceDemande,a.categorie,a.operation,a.description,a.caracteristiques].some(v => v.toLocaleLowerCase("fr").includes(terme)))
      .sort((a,b) => b.modifieLe.localeCompare(a.modifieLe));
  }, [annonces,recherche,filtre,filtreOperation,filtreCategorie]);
  function exporter() {
    const entetes = ["Référence","Titre","Catégorie","Opération","Ville","Quartier","Description","Caractéristiques","Prix indicatif","Statut","Référence demande","URL image","Créée le","Modifiée le"];
    const lignes = annonces.map(a => [a.id,a.titre,a.categorie,a.operation,a.ville,a.quartier,a.description,a.caracteristiques,a.prixIndicatif,a.statut,a.referenceDemande,a.imageUrl,a.creeLe,a.modifieLe]);
    const csv = [entetes,...lignes].map(l => l.map(v => `"${String(v ?? "").replace(/"/g,'""')}"`).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}));
    const lien = document.createElement("a"); lien.href=url; lien.download="cofis-annonces-preparation.csv"; lien.click(); URL.revokeObjectURL(url);
  }
  const compte = (s: StatutAnnonce) => annonces.filter(a=>a.statut===s).length;
  return <CadreApplication><div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 text-xs text-slate-400">Espace de travail / Catalogue</p><h2 className="text-2xl font-bold tracking-tight text-slate-900">Préparation des annonces</h2><p className="mt-1 text-sm text-slate-500">Constituez les fiches des biens confiés à COFIS avant leur validation.</p></div><div className="flex gap-2"><button onClick={exporter} disabled={!annonces.length} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 disabled:opacity-40"><Download size={15}/> Exporter</button><button onClick={()=>ouvrir()} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-800"><Plus size={16}/> Nouvelle fiche</button></div></div>
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4"><div className="flex gap-3"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-amber-800"/><div><p className="text-xs font-semibold text-amber-950">Registre de préparation — démonstration locale</p><p className="mt-1 text-[11px] leading-5 text-amber-900">Le statut « Publiée » rend la fiche visible dans le catalogue de démonstration de ce même navigateur. Cette publication locale ne met pas l’annonce en ligne pour les autres visiteurs. Les données restent dans ce navigateur uniquement.</p></div></div></div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[{s:"Brouillon" as const,c:"bg-slate-100 text-slate-700"},{s:"À valider" as const,c:"bg-blue-50 text-blue-700"},{s:"Publiée" as const,c:"bg-emerald-50 text-emerald-700"},{s:"Archivée" as const,c:"bg-amber-50 text-amber-800"}].map(x=><article key={x.s} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs text-slate-500">{x.s}</p><p className="mt-2 text-3xl font-semibold text-slate-950">{pret?compte(x.s):"—"}</p><span className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${x.c}`}>{x.s}</span></article>)}</div>
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row"><div className="relative min-w-0 flex-1 sm:max-w-sm"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={recherche} onChange={e=>setRecherche(e.target.value)} placeholder="Titre, ville, référence…" className="h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-xs outline-none focus:border-blue-500"/></div><select value={filtre} onChange={e=>setFiltre(e.target.value as typeof filtre)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs"><option value="Toutes">Tous les statuts</option><option>Brouillon</option><option>À valider</option><option>Publiée</option><option>Archivée</option></select><select aria-label="Filtrer par opération" value={filtreOperation} onChange={e=>setFiltreOperation(e.target.value as typeof filtreOperation)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs"><option value="Toutes">Toutes les opérations</option><option>Vente</option><option>Location</option><option>Gestion locative</option><option>À déterminer</option></select><select aria-label="Filtrer par catégorie" value={filtreCategorie} onChange={e=>setFiltreCategorie(e.target.value as typeof filtreCategorie)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs"><option value="Toutes">Toutes les catégories</option>{["Terrain","Maison","Appartement","Immeuble","Local commercial","Autre"].map(v=><option key={v}>{v}</option>)}</select>{(recherche||filtre!=="Toutes"||filtreOperation!=="Toutes"||filtreCategorie!=="Toutes")&&<button type="button" onClick={()=>{setRecherche("");setFiltre("Toutes");setFiltreOperation("Toutes");setFiltreCategorie("Toutes");}} className="h-10 rounded-xl px-3 text-xs font-semibold text-blue-700 hover:bg-blue-50">Réinitialiser</button>}</div>
    <p className="border-b border-slate-100 px-5 py-3 text-[10px] text-slate-400">{filtrees.length} fiche(s) affichée(s) sur {annonces.length}</p>
    {!pret?<p className="p-8 text-center text-xs text-slate-400">Chargement…</p>:!filtrees.length?<div className="px-6 py-14 text-center"><ClipboardList size={30} className="mx-auto text-slate-300"/><p className="mt-4 text-sm font-semibold text-slate-700">Aucune fiche à afficher</p><p className="mt-1 text-xs text-slate-400">Créez une fiche de préparation à partir des informations vérifiées par l’équipe.</p><button onClick={()=>ouvrir()} className="mt-5 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white">Créer une fiche</button></div>:<div className="divide-y divide-slate-100">{filtrees.map(a=><article key={a.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-semibold text-slate-800">{a.titre}</h3><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-semibold text-slate-600">{a.categorie}</span><span className="rounded-full bg-blue-50 px-2 py-1 text-[9px] font-semibold text-blue-700">{a.operation}</span></div><p className="mt-1 text-xs text-slate-500">{a.quartier ? a.quartier+", " : ""}{a.ville} · {a.id}</p>{a.referenceDemande&&<p className="mt-1 text-[10px] text-slate-400">Demande liée : {a.referenceDemande}</p>}</div><div className="flex items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${a.statut==="À valider"?"bg-blue-50 text-blue-700":a.statut==="Publiée"?"bg-emerald-50 text-emerald-700":a.statut==="Archivée"?"bg-amber-50 text-amber-800":"bg-slate-100 text-slate-600"}`}>{a.statut}</span>{a.statut==="Brouillon"?<button type="button" onClick={()=>changerStatut(a,"À valider")} title="Envoyer à la revue COFIS" aria-label={`Envoyer ${a.titre} à la revue`} className="rounded-lg border border-blue-200 p-2 text-blue-700 hover:bg-blue-50"><Send size={14}/></button>:a.statut==="À valider"?<><button type="button" onClick={()=>changerStatut(a,"Publiée")} title="Publier dans le catalogue local" aria-label={`Publier ${a.titre}`} className="rounded-lg border border-emerald-200 p-2 text-emerald-700 hover:bg-emerald-50"><Eye size={14}/></button><button type="button" onClick={()=>changerStatut(a,"Brouillon")} title="Repasser en brouillon" aria-label={`Repasser ${a.titre} en brouillon`} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"><RotateCcw size={14}/></button></>:a.statut==="Publiée"?<button type="button" onClick={()=>changerStatut(a,"À valider")} title="Retirer du catalogue local" aria-label={`Retirer ${a.titre} du catalogue`} className="rounded-lg border border-amber-200 p-2 text-amber-700 hover:bg-amber-50"><RotateCcw size={14}/></button>:<button type="button" onClick={()=>changerStatut(a,"Brouillon")} title="Restaurer en brouillon" aria-label={`Restaurer ${a.titre}`} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"><RotateCcw size={14}/></button>}<button onClick={()=>ouvrirApercu(a)} aria-label={`Prévisualiser ${a.titre}`} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700"><Eye size={15}/></button><button onClick={()=>ouvrir(a)} aria-label={`Modifier ${a.titre}`} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"><Pencil size={15}/></button>{a.statut!=="Archivée"&&<button onClick={()=>persister(annonces.map(x=>x.id===a.id?{...x,statut:"Archivée" as const,modifieLe:new Date().toISOString()}:x))} aria-label={`Archiver ${a.titre}`} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-700"><Archive size={15}/></button>}</div></article>)}</div>}</section>
    {apercu&&<div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setApercu(null);}}><section role="dialog" aria-modal="true" aria-labelledby="titre-apercu-annonce" className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"><div className="flex items-center justify-between border-b border-slate-100 p-5"><div><p className="text-[10px] font-bold uppercase tracking-widest text-blue-700">Aperçu interne</p><h3 id="titre-apercu-annonce" className="mt-1 text-lg font-semibold">{apercu.titre}</h3></div><button onClick={()=>setApercu(null)} aria-label="Fermer" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={18}/></button></div><div className="p-5">{apercu.imageUrl?<Image src={apercu.imageUrl} alt={"Visuel de " + apercu.titre} width={1200} height={600} unoptimized className="h-56 w-full rounded-xl bg-slate-100 object-cover"/>:<div className="flex h-40 items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-400">Aucune image principale renseignée</div>}{apercu.referenceDemande&&<div className="mt-5 rounded-xl border border-slate-200 p-4"><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Médias reçus avec la demande propriétaire</p><p className="mt-1 text-[10px] text-slate-400">Source : {apercu.referenceDemande}</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] text-slate-600">{mediasApercu===null?"…":`${mediasApercu.length} fichier(s)`}</span></div>{mediasApercu===null?<p className="mt-3 text-xs text-slate-400">Chargement des médias locaux…</p>:mediasApercu.length===0?<p className="mt-3 text-xs text-slate-400">Aucun média disponible dans ce navigateur pour cette demande.</p>:<div className="mt-3 grid gap-3 sm:grid-cols-2">{mediasApercu.map(media=><div key={media.id} className="overflow-hidden rounded-xl border border-slate-100">{media.type.startsWith("image/")?<a href={media.url} target="_blank" rel="noreferrer" className="block bg-slate-100"><Image src={media.url} alt={media.nom} width={640} height={360} unoptimized className="h-36 w-full object-cover"/></a>:media.type.startsWith("video/")?<video src={media.url} controls preload="metadata" className="h-36 w-full bg-slate-950 object-contain" aria-label={media.nom}/>:<div className="flex h-36 items-center justify-center bg-slate-50 text-slate-400"><ImageIcon size={24}/></div>}<div className="flex items-center justify-between gap-2 p-3"><span className="min-w-0 truncate text-[11px] text-slate-600">{media.type.startsWith("video/")?<Film size={11} className="mr-1 inline"/>:<ImageIcon size={11} className="mr-1 inline"/>}{media.nom}</span><a href={media.url} download={media.nom} className="shrink-0 text-[10px] font-semibold text-blue-700 hover:underline">Télécharger</a></div></div>)}</div>}<p className="mt-3 text-[10px] leading-5 text-amber-700">Ces fichiers sont consultables uniquement dans le navigateur où la demande a été déposée. Ils ne sont pas transférés vers un stockage COFIS partagé.</p></div>}<div className="mt-5 flex flex-wrap gap-2"><span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-semibold text-blue-700">{apercu.operation}</span><span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold text-slate-600">{apercu.categorie}</span></div><p className="mt-3 text-xs text-slate-500">{apercu.quartier?apercu.quartier+", ":""}{apercu.ville}</p><p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-600">{apercu.description||"Aucune description renseignée."}</p><div className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2"><div><p className="text-[10px] text-slate-400">Caractéristiques</p><p className="mt-1 text-xs font-semibold">{apercu.caracteristiques||"Non renseignées"}</p></div><div><p className="text-[10px] text-slate-400">Prix indicatif</p><p className="mt-1 text-xs font-semibold">{apercu.prixIndicatif||"Sur demande"}</p></div></div><div className="mt-5 rounded-xl border border-slate-200 p-4"><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Repères de préparation</p><p className="mt-1 text-[10px] text-slate-400">Aide visuelle indicative, sans règle de validation automatique.</p></div><span className="text-xs font-semibold text-slate-700">{[!!apercu.titre.trim(),!!apercu.ville.trim(),!!apercu.description.trim(),!!apercu.caracteristiques.trim(),apercu.operation!=="À déterminer",!!apercu.imageUrl.trim()||(mediasApercu?.length??0)>0].filter(Boolean).length}/6</span></div><div className="mt-3 grid gap-2 sm:grid-cols-2">{[{label:"Titre renseigné",ok:!!apercu.titre.trim()},{label:"Ville renseignée",ok:!!apercu.ville.trim()},{label:"Description renseignée",ok:!!apercu.description.trim()},{label:"Caractéristiques précisées",ok:!!apercu.caracteristiques.trim()},{label:"Opération définie",ok:apercu.operation!=="À déterminer"},{label:"Visuel disponible",ok:!!apercu.imageUrl.trim()||(mediasApercu?.length??0)>0}].map(point=><p key={point.label} className={`flex items-center gap-2 text-[11px] ${point.ok?"text-emerald-700":"text-slate-400"}`}><span className={`h-1.5 w-1.5 rounded-full ${point.ok?"bg-emerald-500":"bg-slate-300"}`}/>{point.label}</p>)}</div></div><div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3"><div><p className="text-[10px] text-slate-400">État de préparation</p><p className="mt-1 text-xs font-semibold text-slate-700">{apercu.statut}</p></div><p className="text-[10px] text-amber-700">Aperçu interne uniquement — aucune publication publique.</p></div><div className="mt-5 flex flex-wrap justify-end gap-2"><button onClick={()=>dupliquer(apercu)} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-600"><Copy size={14}/> Dupliquer en brouillon</button><button onClick={()=>{const a=apercu;setApercu(null);ouvrir(a);}} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-3 py-2.5 text-xs font-bold text-white"><Pencil size={14}/> Modifier</button></div></div></section></div>}
    {modalOuvert?<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setModalOuvert(false);}}><section role="dialog" aria-modal="true" aria-labelledby="titre-form-annonce" className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between"><div><p className="text-[10px] font-bold uppercase tracking-widest text-blue-700">Fiche interne COFIS</p><h3 id="titre-form-annonce" className="mt-2 text-xl font-semibold">{edition?"Modifier la fiche":"Nouvelle fiche de préparation"}</h3></div><button onClick={()=>setModalOuvert(false)} aria-label="Fermer" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={18}/></button></div>
    <form onSubmit={enregistrer} className="mt-6 space-y-4">{!edition&&demandesDisponibles.length>0&&<label className={etiquette}><span className="inline-flex items-center gap-2"> <Link2 size={13}/> Préremplir depuis une demande propriétaire</span><select defaultValue="" onChange={e=>importerDemande(e.target.value)} className={champ}><option value="">Choisir une demande (facultatif)</option>{demandesDisponibles.map(d=><option key={d.id} value={d.id}>{d.id} · {d.nom} · {d.ville}</option>)}</select><span className="mt-1 block text-[10px] font-normal text-slate-400">Les informations seront copiées dans cette fiche et resteront modifiables.</span></label>}<label className={etiquette}>Titre de présentation *<input required minLength={3} maxLength={120} value={formulaire.titre} onChange={e=>setFormulaire({...formulaire,titre:e.target.value})} className={champ}/></label><div className="grid gap-4 sm:grid-cols-2"><label className={etiquette}>Catégorie<select value={formulaire.categorie} onChange={e=>setFormulaire({...formulaire,categorie:e.target.value as Categorie})} className={champ}>{["Terrain","Maison","Appartement","Immeuble","Local commercial","Autre"].map(v=><option key={v}>{v}</option>)}</select></label><label className={etiquette}>Projet<select value={formulaire.operation} onChange={e=>setFormulaire({...formulaire,operation:e.target.value as Operation})} className={champ}>{["Vente","Location","Gestion locative","À déterminer"].map(v=><option key={v}>{v}</option>)}</select></label></div><div className="grid gap-4 sm:grid-cols-2"><label className={etiquette}>Ville *<input required maxLength={100} value={formulaire.ville} onChange={e=>setFormulaire({...formulaire,ville:e.target.value})} className={champ}/></label><label className={etiquette}>Quartier / secteur<input maxLength={120} value={formulaire.quartier} onChange={e=>setFormulaire({...formulaire,quartier:e.target.value})} className={champ}/></label></div><label className={etiquette}>Description<textarea rows={4} maxLength={2000} value={formulaire.description} onChange={e=>setFormulaire({...formulaire,description:e.target.value})} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"/></label><label className={etiquette}>Caractéristiques / surface<input maxLength={240} value={formulaire.caracteristiques} onChange={e=>setFormulaire({...formulaire,caracteristiques:e.target.value})} className={champ} placeholder="Ex. 500 m², 4 chambres…"/></label><label className={etiquette}>Prix indicatif (texte libre, facultatif)<input maxLength={100} value={formulaire.prixIndicatif} onChange={e=>setFormulaire({...formulaire,prixIndicatif:e.target.value})} className={champ} placeholder="Ex. Sur demande"/></label><label className={etiquette}>URL d’image (facultatif)<input type="url" value={formulaire.imageUrl} onChange={e=>setFormulaire({...formulaire,imageUrl:e.target.value})} className={champ} placeholder="https://…"/></label><label className={etiquette}>Référence de la demande propriétaire (facultatif)<input maxLength={100} value={formulaire.referenceDemande} onChange={e=>setFormulaire({...formulaire,referenceDemande:e.target.value})} className={champ} placeholder="PRISE-DEMO-…"/></label><div className="grid gap-4 sm:grid-cols-2"><label className={etiquette}>État de préparation<select value={formulaire.statut} onChange={e=>setFormulaire({...formulaire,statut:e.target.value as StatutAnnonce})} className={champ}><option>Brouillon</option><option>À valider</option><option>Publiée</option><option>Archivée</option></select></label><div className="rounded-xl bg-slate-50 p-3 text-[10px] leading-5 text-slate-500">« À valider » attend une décision de COFIS. « Publiée » affiche la fiche dans le catalogue local de démonstration de ce navigateur uniquement.</div></div>{erreur&&<p role="alert" className="text-xs text-rose-700">{erreur}</p>}<div className="flex justify-end gap-2 pt-2"><button type="button" onClick={()=>setModalOuvert(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600">Annuler</button><button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white"><Save size={15}/> Enregistrer la fiche</button></div></form></section></div>:null}
  </div></CadreApplication>;
}
