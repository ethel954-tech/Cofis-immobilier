"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin } from "lucide-react";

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

  return <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900 sm:px-8">
    <div className="mx-auto max-w-3xl">
      <Link href={`/biens/${id}`} className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-blue-700"><ArrowLeft size={15}/> Retour à l’annonce</Link>
      <div className="mt-7 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-slate-950 px-6 py-8 text-white sm:px-9"><p className="text-[10px] font-bold uppercase tracking-[.22em] text-blue-300">Contacter COFIS IMMOBILIER</p><h1 className="mt-3 text-2xl font-semibold sm:text-3xl">Demande d’informations</h1><p className="mt-3 max-w-xl text-sm leading-7 text-white/65">Laissez vos coordonnées et votre message. Vous pouvez également demander les coordonnées GPS exactes du bien ; elles ne sont pas affichées publiquement.</p></div>
        <div className="p-6 sm:p-9">
          <div className="flex items-start gap-3 rounded-2xl bg-blue-50 p-4"><MapPin size={18} className="mt-0.5 shrink-0 text-blue-700"/><div><p className="text-sm font-bold">{bien.titre}</p><p className="mt-1 text-xs text-slate-500">{bien.quartier}, {bien.ville} · {bien.operation}</p><p className="mt-1 text-[10px] font-semibold text-blue-800">Référence : {id.toUpperCase()}</p></div></div>
          {envoye ? <div className="py-12 text-center"><CheckCircle2 size={42} className="mx-auto text-emerald-600"/><h2 className="mt-5 text-xl font-semibold">Votre demande est enregistrée.</h2><p className="mt-3 text-sm leading-7 text-slate-500">Votre demande et votre préférence concernant les coordonnées exactes ont été conservées dans le stockage local de ce navigateur pour la démonstration.</p><p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-xs leading-6 text-amber-900">Aucune demande n’a été transmise à COFIS. Cette version ne déclenche ni e-mail, ni appel, ni notification.</p><Link href={`/biens/${id}`} className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-blue-700">Retour au bien <ArrowRight size={15}/></Link></div> : <form onSubmit={envoyer} className="mt-7 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2"><label className="block text-xs font-semibold text-slate-700">Nom complet *<input required minLength={2} maxLength={120} value={nom} onChange={e=>setNom(e.target.value)} placeholder="Votre nom" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"/></label><label className="block text-xs font-semibold text-slate-700">Adresse e-mail *<input required type="email" maxLength={160} value={email} onChange={e=>setEmail(e.target.value)} placeholder="nom@exemple.com" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"/></label></div>
            <label className="block text-xs font-semibold text-slate-700">Téléphone *<input required type="tel" maxLength={30} value={telephone} onChange={e=>setTelephone(e.target.value)} placeholder="+237 6XX XX XX XX" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"/></label>
            <label className="block text-xs font-semibold text-slate-700">Votre message *<textarea required minLength={10} maxLength={1500} rows={5} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Je souhaite obtenir plus d’informations sur ce bien…" className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"/></label>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-xs leading-6 text-slate-700"><input type="checkbox" checked={souhaiteCoordonneesExactes} onChange={e=>setSouhaiteCoordonneesExactes(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-blue-700"/><span><strong className="block text-slate-800">Je souhaite recevoir les coordonnées GPS exactes de ce bien.</strong>COFIS pourra examiner cette demande et vous communiquer les informations après échange. Les coordonnées exactes ne seront pas publiées sur le site.</span></label>
            {erreur && <p role="alert" className="text-xs text-rose-700">{erreur}</p>}
            <button type="submit" className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-bold text-white transition hover:bg-blue-800">Enregistrer ma demande <ArrowRight size={16}/></button>
          </form>}
          {!envoye && <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-[10px] leading-5 text-amber-900"><b>Prototype local :</b> les informations sont stockées dans ce navigateur uniquement. Elles ne sont pas envoyées à COFIS. Ne saisissez pas de données sensibles.</p>}
        </div>
      </div>
    </div>
  </main>;
}
