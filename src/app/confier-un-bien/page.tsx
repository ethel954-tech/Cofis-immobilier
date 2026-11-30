"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";

type TypeBien = "Terrain" | "Maison" | "Appartement" | "Immeuble" | "Local commercial" | "Autre";
type Operation = "Vente" | "Location" | "Gestion locative" | "À déterminer";

export default function ConfierUnBienPage() {
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [ville, setVille] = useState("");
  const [quartier, setQuartier] = useState("");
  const [typeBien, setTypeBien] = useState<TypeBien>("Maison");
  const [operation, setOperation] = useState<Operation>("À déterminer");
  const [description, setDescription] = useState("");
  const [accord, setAccord] = useState(false);
  const [envoye, setEnvoye] = useState(false);
  const [erreur, setErreur] = useState("");

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur("");
    if (!accord) {
      setErreur("Veuillez confirmer que COFIS peut vous recontacter au sujet de cette demande.");
      return;
    }
    try {
      const cle = "cofis_demandes_prise_en_charge_demo_v1";
      const contenu: unknown = JSON.parse(localStorage.getItem(cle) ?? "[]");
      const demandes = Array.isArray(contenu) ? contenu : [];
      demandes.push({
        id: `PRISE-DEMO-${Date.now()}`,
        nom: nom.trim(),
        email: email.trim().toLowerCase(),
        telephone: telephone.trim(),
        ville: ville.trim(),
        quartier: quartier.trim(),
        typeBien,
        operation,
        description: description.trim(),
        statut: "Nouvelle",
        dateSoumission: new Date().toISOString()
      });
      localStorage.setItem(cle, JSON.stringify(demandes));
      window.dispatchEvent(new Event("cofis-demandes-prise-en-charge-change"));
      setEnvoye(true);
    } catch {
      setErreur("Impossible d’enregistrer votre demande dans ce navigateur. Veuillez réessayer.");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-blue-700"><ArrowLeft size={15}/> Retour au site</Link>
        <div className="mt-7 grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-[.8fr_1.2fr]">
          <aside className="bg-slate-950 p-7 text-white sm:p-10">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-xl font-black">C</span>
            <p className="mt-10 text-[10px] font-bold uppercase tracking-[.22em] text-blue-300">Propriétaires</p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight">Confiez votre bien à COFIS.</h1>
            <p className="mt-5 text-sm leading-7 text-white/65">Présentez-nous votre propriété et votre projet. Notre équipe pourra étudier votre demande et vous recontacter.</p>
            <div className="mt-9 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4"><ShieldCheck size={19} className="mt-0.5 shrink-0 text-blue-300"/><p className="text-xs leading-6 text-white/70">Les annonces sont créées, vérifiées et publiées par COFIS. L’envoi de ce formulaire ne publie pas automatiquement votre bien.</p></div>
            <p className="mt-8 text-[10px] text-white/35">COFIS IMMOBILIER · Demande de prise en charge</p>
          </aside>
          <section className="p-6 sm:p-10">
            {envoye ? (
              <div className="py-12 text-center">
                <CheckCircle2 size={44} className="mx-auto text-emerald-600"/>
                <h2 className="mt-5 text-2xl font-semibold">Votre demande est enregistrée.</h2>
                <p className="mt-3 text-sm leading-7 text-slate-500">Merci. Les informations ont été conservées dans le navigateur pour cette démonstration.</p>
                <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-xs leading-6 text-amber-900">Cette version ne transmet pas votre demande à COFIS et ne déclenche aucun e-mail ou appel. Aucun bien n’est publié automatiquement.</p>
                <Link href="/" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-blue-700">Retour à l’accueil <ArrowRight size={15}/></Link>
              </div>
            ) : (
              <>
                <p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-700">Prise de contact</p>
                <h2 className="mt-2 text-2xl font-semibold">Parlez-nous de votre bien.</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">Les champs marqués d’un astérisque sont obligatoires.</p>
                <form onSubmit={envoyer} className="mt-7 space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="text-xs font-semibold text-slate-700">Nom complet / Société *<input required minLength={2} maxLength={120} value={nom} onChange={e=>setNom(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" placeholder="Votre nom"/></label>
                    <label className="text-xs font-semibold text-slate-700">Téléphone *<input required type="tel" maxLength={30} value={telephone} onChange={e=>setTelephone(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" placeholder="+237 6XX XX XX XX"/></label>
                  </div>
                  <label className="block text-xs font-semibold text-slate-700">Adresse e-mail *<input required type="email" maxLength={160} value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" placeholder="nom@exemple.com"/></label>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="text-xs font-semibold text-slate-700">Ville *<input required maxLength={100} value={ville} onChange={e=>setVille(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" placeholder="Yaoundé, Douala…"/></label>
                    <label className="text-xs font-semibold text-slate-700">Quartier / Secteur<input maxLength={120} value={quartier} onChange={e=>setQuartier(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" placeholder="Ex. Bastos"/></label>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="text-xs font-semibold text-slate-700">Type de bien *<select value={typeBien} onChange={e=>setTypeBien(e.target.value as TypeBien)} className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal outline-none focus:border-blue-500"><option>Terrain</option><option>Maison</option><option>Appartement</option><option>Immeuble</option><option>Local commercial</option><option>Autre</option></select></label>
                    <label className="text-xs font-semibold text-slate-700">Votre projet *<select value={operation} onChange={e=>setOperation(e.target.value as Operation)} className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal outline-none focus:border-blue-500"><option>À déterminer</option><option>Vente</option><option>Location</option><option>Gestion locative</option></select></label>
                  </div>
                  <label className="block text-xs font-semibold text-slate-700">Quelques informations sur le bien<textarea rows={4} maxLength={1500} value={description} onChange={e=>setDescription(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" placeholder="Surface approximative, nombre de pièces, situation du bien…"/></label>
                  <label className="flex items-start gap-2 text-[11px] leading-5 text-slate-500"><input type="checkbox" checked={accord} onChange={e=>setAccord(e.target.checked)} className="mt-1 accent-blue-700"/>J’accepte que COFIS me recontacte au sujet de cette demande.</label>
                  {erreur && <p role="alert" className="text-xs text-rose-700">{erreur}</p>}
                  <button type="submit" className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-bold text-white transition hover:bg-blue-800">Soumettre ma demande <ArrowRight size={16}/></button>
                </form>
                <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[10px] leading-5 text-amber-900"><b>Prototype local :</b> les données restent dans ce navigateur uniquement. Ne saisissez pas de données sensibles ni de documents personnels.</p>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
