"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, Heart, MapPin, Search } from "lucide-react";
import { biensPublics } from "@/lib/donnees/catalogue-public";
import { abonnementAnnoncesPubliques, instantaneAnnoncesPubliques, lireBiensPublies } from "@/lib/donnees/annonces-publiques-demo";
import { abonnementFavoris, basculerFavori, instantaneFavoris, lireFavoris } from "@/lib/donnees/favoris-publics-demo";

export default function PageFavorisBiens() {
  const catalogueBrut = useSyncExternalStore(abonnementAnnoncesPubliques, instantaneAnnoncesPubliques, () => "[]");
  const biensPublies = useMemo(() => catalogueBrut === "[]" ? [] : lireBiensPublies(), [catalogueBrut]);
  const catalogue = useMemo(() => [...biensPublics, ...biensPublies], [biensPublies]);
  const favorisBrut = useSyncExternalStore(abonnementFavoris, instantaneFavoris, () => "[]");
  const favorisIds = useMemo(() => lireFavoris(favorisBrut), [favorisBrut]);
  const favoris = useMemo(() => catalogue.filter(bien => favorisIds.includes(bien.id)), [catalogue, favorisIds]);

  return (
    <main className="min-h-screen bg-[#f7f9fc] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-5 sm:px-8">
          <Link href="/biens" className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-800 font-black text-white">C</span><span><b className="block text-sm tracking-[.18em]">COFIS</b><span className="block text-[9px] font-semibold tracking-[.25em] text-blue-700">IMMOBILIER</span></span></Link>
          <Link href="/biens" className="text-xs font-semibold text-blue-800 hover:text-blue-950">Explorer les biens <ArrowRight className="ml-1 inline" size={13}/></Link>
        </div>
      </header>
      <section className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 sm:py-16">
        <Link href="/biens" className="inline-flex items-center gap-2 text-[11px] font-semibold text-slate-500 hover:text-blue-700"><ArrowLeft size={14}/> Retour au catalogue</Link>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-[10px] font-bold uppercase tracking-[.22em] text-blue-700">Votre sélection</p><h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Mes favoris</h1><p className="mt-3 max-w-xl text-sm leading-7 text-slate-500">Retrouvez ici les biens que vous souhaitez garder à portée de main.</p></div>
          <span className="rounded-full bg-blue-50 px-4 py-2 text-xs font-bold text-blue-800">{favoris.length} bien(s) sauvegardé(s)</span>
        </div>
        {favoris.length ? <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{favoris.map(bien=><article key={bien.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <Link href={`/biens/${bien.id}`} className="block"><div className="h-52 bg-cover bg-center" style={{backgroundImage:`url(${bien.image})`}}/><div className="p-5"><div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-wider text-blue-700"><span>{bien.operation}</span><span>·</span><span>{bien.categorie}</span></div><h2 className="mt-3 text-lg font-semibold">{bien.titre}</h2><p className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-400"><MapPin size={12}/>{bien.quartier}, {bien.ville}</p><p className="mt-4 text-xs font-bold text-blue-800">{bien.prix}</p></div></Link>
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3"><Link href={`/biens/${bien.id}`} className="text-[10px] font-bold text-blue-700 hover:underline">Voir le bien <ArrowRight className="ml-1 inline" size={12}/></Link><button type="button" onClick={()=>basculerFavori(bien.id)} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[10px] font-semibold text-slate-500 hover:bg-slate-100 hover:text-blue-800"><Heart size={13} fill="currentColor"/> Retirer</button></div>
        </article>)}</div> : <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"><Heart size={32} className="mx-auto text-slate-300"/><h2 className="mt-4 text-lg font-semibold">Votre sélection est vide</h2><p className="mx-auto mt-2 max-w-md text-xs leading-6 text-slate-500">Lorsque vous repérez un bien intéressant, sélectionnez le cœur sur sa fiche ou dans le catalogue pour le retrouver ici.</p><Link href="/biens" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-800 px-5 py-3 text-xs font-bold text-white hover:bg-blue-900"><Search size={14}/> Parcourir les biens</Link></div>}
        <p className="mt-10 text-[10px] leading-5 text-slate-400">Les favoris sont enregistrés localement dans ce navigateur. Ils ne sont pas associés à un compte client et ne sont pas synchronisés avec d’autres appareils.</p>
      </section>
      <footer className="border-t border-slate-200 bg-white px-5 py-7 text-center text-[10px] text-slate-400">© {new Date().getFullYear()} COFIS IMMOBILIER</footer>
    </main>
  );
}
