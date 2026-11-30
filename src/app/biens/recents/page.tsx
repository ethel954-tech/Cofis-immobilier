"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, Clock3, MapPin } from "lucide-react";
import { biensPublics } from "@/lib/donnees/catalogue-public";
import { abonnementAnnoncesPubliques, instantaneAnnoncesPubliques, lireBiensPublies } from "@/lib/donnees/annonces-publiques-demo";
import { abonnementRecents, instantaneRecents, lireRecents } from "@/lib/donnees/biens-consultes-demo";

export default function PageBiensRecents() {
  const catalogueBrut = useSyncExternalStore(abonnementAnnoncesPubliques, instantaneAnnoncesPubliques, () => "[]");
  const biensPublies = useMemo(() => catalogueBrut === "[]" ? [] : lireBiensPublies(), [catalogueBrut]);
  const catalogue = useMemo(() => [...biensPublics, ...biensPublies], [biensPublies]);
  const recentsBrut = useSyncExternalStore(abonnementRecents, instantaneRecents, () => "[]");
  const ids = useMemo(() => lireRecents(recentsBrut), [recentsBrut]);
  const recents = useMemo(() => ids.map(id => catalogue.find(bien => bien.id === id)).filter((bien): bien is (typeof catalogue)[number] => Boolean(bien)), [catalogue, ids]);

  return (
    <main className="min-h-screen bg-[#f7f9fc] text-slate-900">
      <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-5 sm:px-8"><Link href="/biens" className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-800 font-black text-white">C</span><span><b className="block text-sm tracking-[.18em]">COFIS</b><span className="block text-[9px] font-semibold tracking-[.25em] text-blue-700">IMMOBILIER</span></span></Link><Link href="/biens" className="text-xs font-semibold text-blue-800">Explorer les biens <ArrowRight className="ml-1 inline" size={13}/></Link></div></header>
      <section className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 sm:py-16">
        <Link href="/biens" className="inline-flex items-center gap-2 text-[11px] font-semibold text-slate-500 hover:text-blue-700"><ArrowLeft size={14}/> Retour au catalogue</Link>
        <div className="mt-8"><p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.22em] text-blue-700"><Clock3 size={13}/> Votre historique</p><h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Biens récemment consultés</h1><p className="mt-3 max-w-xl text-sm leading-7 text-slate-500">Reprenez facilement votre exploration. Les douze dernières fiches consultées sont conservées dans ce navigateur.</p></div>
        {recents.length ? <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{recents.map(bien=><Link key={bien.id} href={`/biens/${bien.id}`} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"><div className="h-52 bg-cover bg-center transition duration-500 group-hover:scale-[1.02]" style={{backgroundImage:`url(${bien.image})`}}/><div className="p-5"><p className="text-[9px] font-bold uppercase tracking-wider text-blue-700">{bien.operation} · {bien.categorie}</p><h2 className="mt-3 text-lg font-semibold">{bien.titre}</h2><p className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-400"><MapPin size={12}/>{bien.quartier}, {bien.ville}</p><p className="mt-4 text-xs font-bold text-blue-800">{bien.prix}</p></div></Link>)}</div> : <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"><Clock3 size={32} className="mx-auto text-slate-300"/><h2 className="mt-4 text-lg font-semibold">Aucune consultation récente</h2><p className="mx-auto mt-2 max-w-md text-xs leading-6 text-slate-500">Les fiches que vous ouvrirez depuis le catalogue apparaîtront ici.</p><Link href="/biens" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-800 px-5 py-3 text-xs font-bold text-white">Parcourir le catalogue <ArrowRight size={14}/></Link></div>}
        <p className="mt-10 text-[10px] leading-5 text-slate-400">Cet historique est local à votre navigateur. Il n’est pas lié à un compte et ne sera pas synchronisé sur un autre appareil.</p>
      </section>
      <footer className="border-t border-slate-200 bg-white px-5 py-7 text-center text-[10px] text-slate-400">© {new Date().getFullYear()} COFIS IMMOBILIER</footer>
    </main>
  );
}
