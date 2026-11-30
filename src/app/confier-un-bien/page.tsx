"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck, UploadCloud, X } from "lucide-react";
import { enregistrerMediasDemande } from "@/lib/donnees/medias-demandes-demo";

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
  const [fichiers, setFichiers] = useState<File[]>([]);
  const [enCours, setEnCours] = useState(false);

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur("");
    if (!accord) {
      setErreur("Veuillez confirmer que COFIS peut vous recontacter au sujet de cette demande.");
      return;
    }
    setEnCours(true);
    try {
      const cle = "cofis_demandes_prise_en_charge_demo_v1";
      const contenu: unknown = JSON.parse(localStorage.getItem(cle) ?? "[]");
      const demandes = Array.isArray(contenu) ? contenu : [];
      const id = `PRISE-DEMO-${Date.now()}`;
      const medias = await enregistrerMediasDemande(id, fichiers);
      demandes.push({
        id,
        nom: nom.trim(),
        email: email.trim().toLowerCase(),
        telephone: telephone.trim(),
        ville: ville.trim(),
        quartier: quartier.trim(),
        typeBien,
        operation,
        description: description.trim(),
        medias,
        statut: "Nouvelle",
        dateSoumission: new Date().toISOString()
      });
      localStorage.setItem(cle, JSON.stringify(demandes));
      window.dispatchEvent(new Event("cofis-demandes-prise-en-charge-change"));
      setEnvoye(true);
    } catch {
      setErreur("Impossible d’enregistrer la demande ou ses fichiers dans ce navigateur. Vérifiez l’espace disponible et réessayez.");
    } finally {
      setEnCours(false);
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
                <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-xs leading-6 text-amber-900">Cette version conserve la demande et les fichiers dans ce navigateur uniquement. Rien n’est transmis à COFIS et aucun bien n’est publié automatiquement.</p>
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
                  <section className="rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center gap-2"><UploadCloud size={18} className="text-blue-700"/><h3 className="text-sm font-semibold text-slate-800">Photos et vidéos du bien <span className="font-normal text-slate-400">(facultatif)</span></h3></div>
                    <p className="mt-1 text-[11px] leading-5 text-slate-500">Ajoutez des photos ou de courtes vidéos pour aider notre équipe à comprendre votre propriété. COFIS examinera ces fichiers avant toute publication.</p>
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime" multiple onChange={e=>{
                      const selection = Array.from(e.target.files ?? []);
                      const combine = [...fichiers, ...selection];
                      const images = combine.filter(f=>f.type.startsWith("image/"));
                      const videos = combine.filter(f=>f.type.startsWith("video/"));
                      const typesValides = combine.every(f=>["image/jpeg","image/png","image/webp","image/gif","video/mp4","video/webm","video/quicktime"].includes(f.type));
                      const taillesValides = combine.every(f=>f.size <= (f.type.startsWith("video/") ? 50 : 10) * 1024 * 1024);
                      if (!typesValides) setErreur("Format non pris en charge. Utilisez JPG, PNG, WEBP, GIF, MP4, WEBM ou MOV.");
                      else if (images.length > 8 || videos.length > 2) setErreur("Maximum : 8 photos et 2 vidéos par demande.");
                      else if (!taillesValides) setErreur("Chaque photo doit faire 10 Mo maximum et chaque vidéo 50 Mo maximum.");
                      else { setErreur(""); setFichiers(combine); }
                      e.currentTarget.value = "";
                    }} className="mt-3 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-blue-700"/>
                    {fichiers.length>0&&<ul className="mt-3 space-y-2">{fichiers.map((f,i)=><li key={i} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 text-[11px]"><span className="min-w-0 truncate text-slate-700">{f.name} <span className="text-slate-400">({(f.size/1024/1024).toFixed(1)} Mo)</span></span><button type="button" onClick={()=>setFichiers(prev=>prev.filter((_,index)=>index!==i))} aria-label={`Retirer ${f.name}`} className="shrink-0 rounded p-1 text-slate-400 hover:bg-slate-200"><X size={14}/></button></li>)}</ul>}
                    <p className="mt-2 text-[10px] text-slate-400">Jusqu’à 8 photos (10 Mo chacune) et 2 vidéos (50 Mo chacune). Stockage local de démonstration uniquement.</p>
                  </section>
                  <label className="flex items-start gap-2 text-[11px] leading-5 text-slate-500"><input type="checkbox" checked={accord} onChange={e=>setAccord(e.target.checked)} className="mt-1 accent-blue-700"/>J’accepte que COFIS me recontacte au sujet de cette demande.</label>
                  {erreur && <p role="alert" className="text-xs text-rose-700">{erreur}</p>}
                  <button type="submit" disabled={enCours} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-bold text-white transition hover:bg-blue-800 disabled:cursor-wait disabled:opacity-60">{enCours ? "Enregistrement…" : "Soumettre ma demande"} <ArrowRight size={16}/></button>
                </form>
                <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[10px] leading-5 text-amber-900"><b>Prototype local :</b> la demande et les médias restent dans ce navigateur uniquement, ne sont pas transmis à COFIS et ne sont pas visibles sur un autre appareil. N’envoyez pas de documents sensibles.</p>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
