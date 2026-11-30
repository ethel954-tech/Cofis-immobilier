"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin, ShieldCheck } from "lucide-react";
import { biensPublics } from "@/lib/donnees/catalogue-public";

export default function DemandeRenseignementsBien() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const bien = biensPublics.find((item) => item.id === id);
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [message, setMessage] = useState("");
  const [souhaiteCoordonneesExactes, setSouhaiteCoordonneesExactes] = useState(true);
  const [envoye, setEnvoye] = useState(false);
  const [erreur, setErreur] = useState("");

  function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur("");
    try {
      const cle = "cofis_demandes_renseignements_demo_v1";
      const existantes: unknown = JSON.parse(localStorage.getItem(cle) ?? "[]");
      const demandes = Array.isArray(existantes) ? existantes : [];
      demandes.push({
        id: `INFO-DEMO-${Date.now()}`,
        bienId: id,
        bienTitre: bien?.titre ?? "",
        nom: nom.trim(),
        email: email.trim().toLowerCase(),
        telephone: telephone.trim(),
        message: message.trim(),
        souhaiteCoordonneesExactes,
        statut: "Nouvelle",
        dateSoumission: new Date().toISOString()
      });
      localStorage.setItem(cle, JSON.stringify(demandes));
      window.dispatchEvent(new Event("cofis-demandes-renseignements-change"));
      setEnvoye(true);
    } catch {
      setErreur("Impossible d’enregistrer votre demande dans ce navigateur. Veuillez réessayer.");
    }
  }

  if (!bien) return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 text-center"><div><h1 className="text-xl font-semibold">Bien introuvable</h1><Link href="/biens" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-blue-700"><ArrowLeft size={16}/> Retour au catalogue</Link></div></main>;

  return (
    <main className="min-h-screen bg-[#f4f7fc] px-5 py-8 text-slate-900 sm:px-8 lg:py-12">
      <div className="mx-auto max-w-[1160px]">
        <Link href={`/biens/${id}`} className="inline-flex items-center gap-2 text-[11px] font-semibold text-slate-500 transition hover:text-blue-700"><ArrowLeft size={14}/> Retour à l’annonce</Link>
        <div className="mt-6 grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/[.06] lg:grid-cols-[.82fr_1.18fr]">
          <aside className="relative isolate flex min-h-[340px] flex-col justify-between overflow-hidden bg-[#081a36] p-7 text-white sm:p-10 lg:min-h-full">
            <div className="absolute inset-0 -z-20 bg-cover bg-center opacity-45" style={{backgroundImage:`url(${bien.images[0]})`}}/>
            <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#061329]/75 via-[#071831]/70 to-[#061329]"/>
            <div><Link href="/" className="inline-flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-lg font-black text-blue-900">C</span><span><b className="block text-xs tracking-[.2em]">COFIS</b><span className="text-[8px] font-semibold tracking-[.3em] text-blue-200">IMMOBILIER</span></span></Link><p className="mt-12 text-[10px] font-bold uppercase tracking-[.22em] text-blue-300">Parlons de votre projet</p><h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">Un bien vous inspire ?</h1><p className="mt-4 max-w-sm text-sm leading-7 text-white/70">Notre équipe est là pour répondre à vos questions et vous aider à avancer sereinement.</p></div>
            <div className="mt-12 rounded-2xl border border-white/15 bg-white/[.08] p-5 backdrop-blur-sm"><p className="text-[9px] font-bold uppercase tracking-[.18em] text-blue-200">Votre sélection</p><p className="mt-3 text-lg font-semibold">{bien.titre}</p><p className="mt-2 flex items-center gap-2 text-[11px] text-white/65"><MapPin size={13}/>{bien.quartier}, {bien.ville}</p><div className="mt-4 flex items-center justify-between border-t border-white/15 pt-4"><span className="text-[10px] text-white/55">{bien.operation} · {bien.categorie}</span><span className="text-xs font-bold text-white">{bien.prix}</span></div></div>
            <div className="mt-7 flex items-center gap-2 text-[10px] text-white/55"><ShieldCheck size={14} className="text-blue-300"/> Votre demande sera examinée par COFIS.</div>
          </aside>

          <section className="p-6 sm:p-10 lg:p-12">
            {envoye ? <div className="flex min-h-[520px] flex-col items-center justify-center py-12 text-center"><span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50"><CheckCircle2 size={34} className="text-emerald-600"/></span><p className="mt-7 text-[10px] font-bold uppercase tracking-[.2em] text-emerald-700">Demande enregistrée · Démonstration</p><h2 className="mt-3 text-2xl font-semibold">Merci pour votre intérêt.</h2><p className="mt-4 max-w-md text-sm leading-7 text-slate-500">Votre demande et votre préférence concernant les coordonnées exactes ont été conservées dans le stockage local de ce navigateur.</p><p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-xs leading-6 text-amber-900">Aucune demande n’a été transmise à COFIS. Cette version ne déclenche ni e-mail, ni appel, ni notification.</p><Link href={`/biens/${id}`} className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-800 px-5 py-3 text-xs font-bold text-white transition hover:bg-blue-900">Retour au bien <ArrowRight size={14}/></Link></div> : <>
              <p className="text-[10px] font-bold uppercase tracking-[.22em] text-blue-700">Demande de contact</p><h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">Comment pouvons-nous vous aider ?</h2><p className="mt-3 text-xs leading-6 text-slate-500">Complétez ce formulaire pour demander des informations sur le bien sélectionné.</p>
              <form onSubmit={envoyer} className="mt-8 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2"><label className="block text-[11px] font-semibold text-slate-700">Nom complet *<input required minLength={2} maxLength={120} value={nom} onChange={e=>setNom(e.target.value)} placeholder="Votre nom" className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-normal outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"/></label><label className="block text-[11px] font-semibold text-slate-700">Adresse e-mail *<input required type="email" maxLength={160} value={email} onChange={e=>setEmail(e.target.value)} placeholder="nom@exemple.com" className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-normal outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"/></label></div>
                <label className="block text-[11px] font-semibold text-slate-700">Téléphone *<input required type="tel" maxLength={30} value={telephone} onChange={e=>setTelephone(e.target.value)} placeholder="+237 6XX XX XX XX" className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-normal outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"/></label>
                <label className="block text-[11px] font-semibold text-slate-700">Votre message *<textarea required minLength={10} maxLength={1500} rows={4} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Je souhaite obtenir plus d’informations sur ce bien…" className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-normal outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"/></label>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/80 p-4 text-[11px] leading-6 text-slate-700"><input type="checkbox" checked={souhaiteCoordonneesExactes} onChange={e=>setSouhaiteCoordonneesExactes(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-blue-700"/><span><strong className="block text-slate-800">Je souhaite recevoir les coordonnées GPS exactes de ce bien.</strong>COFIS pourra examiner cette demande et vous communiquer les informations après échange. Les coordonnées exactes ne seront pas publiées sur le site.</span></label>
                {erreur && <p role="alert" className="text-xs text-rose-700">{erreur}</p>}
                <button type="submit" className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-800 px-5 text-xs font-bold text-white transition hover:-translate-y-0.5 hover:bg-blue-900">Envoyer ma demande <ArrowRight size={15} className="transition group-hover:translate-x-1"/></button>
              </form>
              <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-[10px] leading-5 text-amber-900"><b>Prototype local :</b> les informations sont stockées dans ce navigateur uniquement. Elles ne sont pas envoyées à COFIS. Ne saisissez pas de données sensibles.</p>
            </>}
          </section>
        </div>
      </div>
    </main>
  );
}
