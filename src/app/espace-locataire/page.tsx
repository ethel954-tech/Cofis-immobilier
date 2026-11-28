"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Building2, CalendarDays, FileText, MapPin, ShieldCheck, Wrench } from "lucide-react";
import { depotLocatairesDemo, type Locataire } from "@/lib/donnees/locataires";
import { depotBauxDemo, type Bail } from "@/lib/donnees/baux";
import { depotUnitesDemo, type Unite } from "@/lib/donnees/unites";
import { depotImmeublesDemo, type Immeuble } from "@/lib/donnees/immeubles";
import { depotMaintenanceDemo, type Intervention } from "@/lib/donnees/maintenance";

const dateLisible = (valeur: string) => {
  const date = new Date(valeur + "T00:00:00");
  return Number.isNaN(date.getTime()) ? valeur : new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(date);
};

export default function EspaceLocataire() {
  const [locataires,setLocataires]=useState<Locataire[]>([]);
  const [baux,setBaux]=useState<Bail[]>([]);
  const [unites,setUnites]=useState<Unite[]>([]);
  const [immeubles,setImmeubles]=useState<Immeuble[]>([]);
  const [interventions,setInterventions]=useState<Intervention[]>([]);
  const [locataireId,setLocataireId]=useState("");
  const [charge,setCharge]=useState(false);

  useEffect(()=>{
    let actif=true;
    Promise.all([depotLocatairesDemo.lister(),depotBauxDemo.lister(),depotUnitesDemo.lister(),depotImmeublesDemo.lister(),depotMaintenanceDemo.lister()])
      .then(([listeLocataires,listeBaux,listeUnites,listeImmeubles,listeInterventions])=>{
        if(!actif)return;
        setLocataires(listeLocataires);setBaux(listeBaux);setUnites(listeUnites);setImmeubles(listeImmeubles);setInterventions(listeInterventions);
        const locataireActif=listeLocataires.find((element)=>element.statut==="Actif");
        if(locataireActif)setLocataireId(String(locataireActif.id));
      }).finally(()=>{if(actif)setCharge(true);});
    return()=>{actif=false;};
  },[]);

  const locataire=locataires.find((element)=>String(element.id)===locataireId);
  const bauxDuLocataire=useMemo(()=>baux.filter((bail)=>bail.locataireId===Number(locataireId)),[baux,locataireId]);
  const bailActif=bauxDuLocataire.find((bail)=>bail.statut==="Actif")??bauxDuLocataire[0];
  const unite=bailActif?unites.find((element)=>element.id===bailActif.uniteId):undefined;
  const immeuble=unite?immeubles.find((element)=>element.id===unite.immeubleId):undefined;
  const interventionsDuLogement=interventions.filter((element)=>Boolean(immeuble&&element.immeuble===immeuble.nom&&(!unite||element.logement===unite.reference)));
  const statutBail=(statut:Bail["statut"])=>({Actif:"Actif",Brouillon:"En préparation",Expiré:"Expiré",Résilié:"Résilié"}[statut]);

  return <main className="min-h-screen bg-[#f5f7fb]">
    <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5"><Link href="/" className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 font-black text-white">C</span><b className="text-xs tracking-widest">COFIS ESPACE CLIENT</b></Link><Link href="/connexion" className="text-xs text-slate-500">Retour à la connexion</Link></div></header>
    <div className="mx-auto max-w-6xl px-5 py-9">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 p-7 text-white sm:p-9"><div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5"/><p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-200">Espace locataire</p><h1 className="mt-3 text-3xl font-semibold">Votre logement, en toute clarté.</h1><p className="mt-3 max-w-xl text-sm leading-7 text-blue-100/75">Consultez les informations de votre bail, votre logement et les interventions signalées.</p><div className="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-200/20 bg-amber-200/10 px-3 py-1.5 text-[10px] text-amber-100"><ShieldCheck size={12}/> Démonstration locale · sans authentification</div></section>

      <section className="mt-6 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm"><label htmlFor="profil-locataire" className="block text-xs font-semibold text-slate-700">Afficher les données de démonstration de</label><select id="profil-locataire" value={locataireId} onChange={(e)=>setLocataireId(e.target.value)} disabled={!charge||locataires.length===0} className="mt-2 h-11 w-full max-w-md rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100">{locataires.map((element)=><option key={element.id} value={element.id}>{element.nom} · {element.ville} · {element.statut}</option>)}</select><p className="mt-2 text-[10px] text-slate-400">Sélecteur de test uniquement. Le portail réel affichera automatiquement les informations du locataire authentifié.</p></section>

      {!charge?<div className="py-20 text-center text-sm text-slate-400">Chargement des informations…</div>:!locataire?<div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">Aucun locataire disponible dans les données de démonstration.</div>:<>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-2"><div><p className="text-xs text-slate-400">Bonjour</p><h2 className="mt-1 text-xl font-semibold text-slate-900">{locataire.nom}</h2></div><span className={`rounded-full px-3 py-1 text-[10px] font-semibold ${locataire.statut==="Actif"?"bg-emerald-50 text-emerald-700":"bg-slate-100 text-slate-600"}`}>{locataire.statut}</span></div>
        <section className="mt-5 grid gap-3 sm:grid-cols-3"><article className="rounded-2xl border border-slate-200 bg-white p-5"><Building2 size={18} className="text-blue-700"/><p className="mt-4 text-2xl font-semibold">{bauxDuLocataire.length}</p><p className="mt-1 text-xs text-slate-500">Bail(s) enregistré(s)</p></article><article className="rounded-2xl border border-slate-200 bg-white p-5"><CalendarDays size={18} className="text-blue-700"/><p className="mt-4 text-2xl font-semibold">{bailActif?"1":"0"}</p><p className="mt-1 text-xs text-slate-500">Bail actif</p></article><article className="rounded-2xl border border-slate-200 bg-white p-5"><Wrench size={18} className="text-blue-700"/><p className="mt-4 text-2xl font-semibold">{interventionsDuLogement.filter((element)=>element.statut!=="Terminée").length}</p><p className="mt-1 text-xs text-slate-500">Intervention(s) en cours</p></article></section>

        <section className="mt-8 grid gap-4 lg:grid-cols-[1.1fr_.9fr]"><article className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2 text-blue-700"><Building2 size={19}/><p className="text-[10px] font-bold uppercase tracking-widest">Votre logement</p></div>{unite&&immeuble?<><h2 className="mt-5 text-xl font-semibold text-slate-900">{immeuble.nom}</h2><p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500"><MapPin size={13}/>{immeuble.adresse}, {immeuble.ville}</p><div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5"><div><p className="text-[10px] text-slate-400">Référence du logement</p><b className="mt-1 block text-sm text-slate-800">{unite.reference}</b></div><div><p className="text-[10px] text-slate-400">Type</p><b className="mt-1 block text-sm text-slate-800">{unite.type}</b></div><div><p className="text-[10px] text-slate-400">Étage</p><b className="mt-1 block text-sm text-slate-800">{unite.etage||"Non renseigné"}</b></div><div><p className="text-[10px] text-slate-400">État du logement</p><b className="mt-1 block text-sm text-slate-800">{unite.statut}</b></div></div></>:<p className="mt-5 text-sm leading-6 text-slate-500">Aucun logement n’est encore associé à un bail de ce profil.</p>}</article>
          <article className="rounded-2xl border border-slate-200 bg-white p-6"><div className="flex items-center gap-2 text-blue-700"><FileText size={19}/><p className="text-[10px] font-bold uppercase tracking-widest">Votre bail</p></div>{bailActif?<><div className="mt-5 flex items-center justify-between gap-2"><h2 className="text-lg font-semibold text-slate-900">{bailActif.reference}</h2><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${bailActif.statut==="Actif"?"bg-emerald-50 text-emerald-700":"bg-amber-50 text-amber-800"}`}>{statutBail(bailActif.statut)}</span></div><div className="mt-6 space-y-5 border-t border-slate-100 pt-5"><div><p className="text-[10px] text-slate-400">Date de début</p><b className="mt-1 block text-sm text-slate-800">{dateLisible(bailActif.dateDebut)}</b></div><div><p className="text-[10px] text-slate-400">Date de fin</p><b className="mt-1 block text-sm text-slate-800">{dateLisible(bailActif.dateFin)}</b></div></div></>:<p className="mt-5 text-sm leading-6 text-slate-500">Aucun bail n’est associé à ce profil dans les données de démonstration.</p>}</article>
        </section>

        <section className="mt-8"><div><h2 className="text-lg font-semibold text-slate-900">Mes demandes de maintenance</h2><p className="mt-1 text-xs text-slate-500">Interventions enregistrées pour votre logement.</p></div><div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">{interventionsDuLogement.length===0?<p className="p-7 text-center text-xs text-slate-500">Aucune intervention enregistrée pour ce logement.</p>:interventionsDuLogement.map((intervention)=><article key={intervention.id} className="border-b border-slate-100 p-4 last:border-0"><div className="flex flex-wrap items-center justify-between gap-2"><b className="text-xs text-slate-800">{intervention.reference} · {intervention.categorie}</b><span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-semibold text-blue-700">{intervention.statut}</span></div><p className="mt-2 text-xs leading-5 text-slate-600">{intervention.description}</p><p className="mt-2 text-[10px] text-slate-400">Signalée le {dateLisible(intervention.dateSignalement)}</p></article>)}</div></section>
        <section className="mt-8 grid gap-4 sm:grid-cols-2"><article className="rounded-2xl border border-slate-200 bg-white p-5"><FileText size={19} className="text-blue-700"/><h3 className="mt-3 text-sm font-semibold text-slate-900">Mes documents</h3><p className="mt-2 text-xs leading-6 text-slate-500">Le téléchargement du bail et des documents sera activé avec le stockage sécurisé.</p><span className="mt-3 inline-block text-[10px] text-slate-400">Non connecté</span></article><article className="rounded-2xl border border-slate-200 bg-white p-5"><Wrench size={19} className="text-blue-700"/><h3 className="mt-3 text-sm font-semibold text-slate-900">Signaler un problème</h3><p className="mt-2 text-xs leading-6 text-slate-500">La création et le suivi des demandes depuis votre portail nécessitent une liaison sécurisée avec le service COFIS.</p><span className="mt-3 inline-block text-[10px] text-slate-400">Non connecté</span></article></section>
      </>}
      <p className="mt-9 text-center text-[10px] text-slate-400">Prototype local. Les données affichées proviennent des dépôts de démonstration COFIS et ne sont pas protégées par un compte client.</p>
    </div>
  </main>;
}
