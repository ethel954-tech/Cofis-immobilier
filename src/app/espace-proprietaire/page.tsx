"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Building2, MapPin, ShieldCheck, Users, Wrench } from "lucide-react";
import EspaceDocumentsDemo from "@/components/portails/EspaceDocumentsDemo";
import { depotProprietairesDemo, type Proprietaire } from "@/lib/donnees/proprietaires";
import { depotImmeublesDemo, type Immeuble } from "@/lib/donnees/immeubles";
import { depotUnitesDemo, type Unite } from "@/lib/donnees/unites";
import { depotMaintenanceDemo, type Intervention } from "@/lib/donnees/maintenance";

const dateLisible = (valeur: string) => {
  const date = new Date(valeur + "T00:00:00");
  return Number.isNaN(date.getTime()) ? valeur : new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(date);
};

export default function EspaceProprietaire() {
  const [proprietaires, setProprietaires] = useState<Proprietaire[]>([]);
  const [immeubles, setImmeubles] = useState<Immeuble[]>([]);
  const [unites, setUnites] = useState<Unite[]>([]);
  const [interventions, setInterventions] = useState<Intervention[]>([]);
  const [proprietaireId, setProprietaireId] = useState("");
  const [charge, setCharge] = useState(false);

  useEffect(() => {
    let actif = true;
    Promise.all([depotProprietairesDemo.lister(), depotImmeublesDemo.lister(), depotUnitesDemo.lister(), depotMaintenanceDemo.lister()])
      .then(([listeProprietaires, listeImmeubles, listeUnites, listeInterventions]) => {
        if (!actif) return;
        setProprietaires(listeProprietaires);
        setImmeubles(listeImmeubles);
        setUnites(listeUnites);
        setInterventions(listeInterventions);
        if (listeProprietaires.length) setProprietaireId(String(listeProprietaires[0].id));
      })
      .finally(() => { if (actif) setCharge(true); });
    return () => { actif = false; };
  }, []);

  const proprietaire = proprietaires.find((element) => String(element.id) === proprietaireId);
  const biens = useMemo(() => immeubles.filter((bien) => bien.proprietaireId === Number(proprietaireId)), [immeubles, proprietaireId]);
  const idsBiens = new Set(biens.map((bien) => bien.id));
  const unitesDuProprietaire = unites.filter((unite) => idsBiens.has(unite.immeubleId));
  const interventionsDuProprietaire = interventions.filter((intervention) => biens.some((bien) => bien.nom === intervention.immeuble));
  const occupees = unitesDuProprietaire.filter((unite) => unite.statut === "Occupée").length;
  const enMaintenance = unitesDuProprietaire.filter((unite) => unite.statut === "En maintenance").length;

  return (
    <main className="min-h-screen bg-[#f5f7fb]">
      <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5"><Link href="/" className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 font-black text-white">C</span><b className="text-xs tracking-widest">COFIS ESPACE CLIENT</b></Link><Link href="/connexion" className="text-xs text-slate-500">Retour à la connexion</Link></div></header>
      <div className="mx-auto max-w-6xl px-5 py-9">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 p-7 text-white sm:p-9">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5"/>
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-200">Espace propriétaire</p>
          <h1 className="mt-3 text-3xl font-semibold">Le suivi de votre patrimoine.</h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-blue-100/75">Consultez les immeubles confiés à COFIS, l’occupation des logements et les interventions enregistrées.</p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-200/20 bg-amber-200/10 px-3 py-1.5 text-[10px] text-amber-100"><ShieldCheck size={12}/> Démonstration locale · sans authentification</div>
        </section>

        <section className="mt-6 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <label htmlFor="profil-proprietaire" className="block text-xs font-semibold text-slate-700">Afficher les données de démonstration de</label>
          <select id="profil-proprietaire" value={proprietaireId} onChange={(e) => setProprietaireId(e.target.value)} disabled={!charge || proprietaires.length===0} className="mt-2 h-11 w-full max-w-md rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100">
            {proprietaires.map((element)=><option key={element.id} value={element.id}>{element.nom} · {element.ville}</option>)}
          </select>
          <p className="mt-2 text-[10px] text-slate-400">Sélecteur de test uniquement. Dans la version sécurisée, le compte connecté déterminera automatiquement les biens visibles.</p>
        </section>

        {!charge ? <div className="py-20 text-center text-sm text-slate-400">Chargement des informations…</div> : !proprietaire ? <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">Aucun propriétaire disponible dans les données de démonstration.</div> : <>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-2"><div><p className="text-xs text-slate-400">Bonjour</p><h2 className="mt-1 text-xl font-semibold text-slate-900">{proprietaire.nom}</h2></div><p className="text-xs text-slate-500">{proprietaire.email}</p></div>
          <section className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[{label:"Immeubles",valeur:biens.length,I:Building2},{label:"Logements",valeur:unitesDuProprietaire.length,I:MapPin},{label:"Logements occupés",valeur:occupees,I:Users},{label:"En maintenance",valeur:enMaintenance,I:Wrench}].map(({label,valeur,I})=><article key={label} className="rounded-2xl border border-slate-200 bg-white p-5"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><I size={17}/></span><p className="mt-4 text-2xl font-semibold text-slate-950">{valeur}</p><p className="mt-1 text-xs text-slate-500">{label}</p></article>)}
          </section>

          <section className="mt-9"><div className="flex items-end justify-between"><div><h2 className="text-lg font-semibold text-slate-900">Votre patrimoine</h2><p className="mt-1 text-xs text-slate-500">Immeubles associés à votre fiche propriétaire.</p></div><span className="text-xs text-slate-400">{biens.length} bien(s)</span></div>
            {biens.length===0?<div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">Aucun immeuble n’est actuellement associé à ce profil dans la démonstration.</div>:<div className="mt-4 grid gap-4 md:grid-cols-2">{biens.map((bien)=>{const logements=unitesDuProprietaire.filter((unite)=>unite.immeubleId===bien.id);const nbOccupes=logements.filter((unite)=>unite.statut==="Occupée").length;return <article key={bien.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5"><div><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Building2 size={19}/></span><h3 className="mt-4 font-semibold text-slate-900">{bien.nom}</h3><p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><MapPin size={12}/>{bien.adresse}, {bien.ville}</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${bien.statut==="Actif"?"bg-emerald-50 text-emerald-700":"bg-slate-100 text-slate-600"}`}>{bien.statut}</span></div><div className="p-5"><div className="flex justify-between text-xs"><span className="text-slate-500">Occupation des unités enregistrées</span><b className="text-slate-800">{nbOccupes}/{logements.length}</b></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{width:logements.length?`${nbOccupes/logements.length*100}%`:"0%"}}/></div><div className="mt-4 flex flex-wrap gap-2">{logements.map((unite)=><span key={unite.id} className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-[10px] text-slate-600">{unite.reference} · {unite.statut}</span>)}</div></div></article>})}</div>}
          </section>

          <section className="mt-9"><div><h2 className="text-lg font-semibold text-slate-900">Interventions sur vos biens</h2><p className="mt-1 text-xs text-slate-500">Demandes de maintenance rattachées à vos immeubles.</p></div><div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">{interventionsDuProprietaire.length===0?<p className="p-7 text-center text-xs text-slate-500">Aucune intervention enregistrée pour vos immeubles.</p>:interventionsDuProprietaire.map((intervention)=><div key={intervention.id} className="flex flex-col gap-2 border-b border-slate-100 p-4 last:border-0 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-semibold text-slate-800">{intervention.reference} · {intervention.categorie}</p><p className="mt-1 text-xs text-slate-500">{intervention.immeuble} · {intervention.logement}</p><p className="mt-1 text-xs text-slate-500">{intervention.description}</p><p className="mt-1 text-[10px] text-slate-400">Signalée le {dateLisible(intervention.dateSignalement)}</p></div><span className="self-start rounded-full bg-blue-50 px-3 py-1 text-[10px] font-semibold text-blue-700">{intervention.statut}</span></div>)}</div></section>

          <section className="mt-8 grid gap-4 lg:grid-cols-[1.2fr_.8fr]"><EspaceDocumentsDemo titre="Les documents de votre patrimoine" introduction="Retrouvez ici les pièces qui pourront être mises à votre disposition par votre gestionnaire." documents={[{nom:"Mandat de gestion",categorie:"Contrat",description:"Document définissant la mission confiée à COFIS.",contexte:"Relation propriétaire"},{nom:"Titre foncier",categorie:"Justificatif de propriété",description:"Pièce de référence associée à un immeuble confié.",contexte:"Bien immobilier"},{nom:"État des lieux",categorie:"Constat",description:"Compte rendu descriptif de l’état d’un logement.",contexte:"Logement"},{nom:"Compte rendu d’intervention",categorie:"Maintenance",description:"Résumé des travaux ou interventions réalisés.",contexte:"Intervention"}]}/><article className="rounded-2xl border border-slate-200 bg-white p-5"><Users size={19} className="text-blue-700"/><h3 className="mt-3 text-sm font-semibold text-slate-900">Votre contact COFIS</h3><p className="mt-2 text-xs leading-6 text-slate-500">{proprietaire.telephone} · {proprietaire.email}</p><span className="mt-3 inline-block text-[10px] text-slate-400">Coordonnées issues de la fiche de démonstration</span></article></section>
        </>}
        <p className="mt-9 text-center text-[10px] text-slate-400">Prototype local. Les données affichées proviennent des dépôts de démonstration COFIS et ne sont pas protégées par un compte client.</p>
      </div>
    </main>
  );
}
