"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, Heart, MapPin, Search, SlidersHorizontal } from "lucide-react";
import { biensPublics, urlCarteIntegree, urlCarteSecteur } from "@/lib/donnees/catalogue-public";
import { abonnementAnnoncesPubliques, instantaneAnnoncesPubliques, lireBiensPublies } from "@/lib/donnees/annonces-publiques-demo";
import { abonnementFavoris, basculerFavori, instantaneFavoris, lireFavoris } from "@/lib/donnees/favoris-publics-demo";

export default function CatalogueBiens() {
  const instantane = useSyncExternalStore(abonnementAnnoncesPubliques, instantaneAnnoncesPubliques, () => "[]");
  const biensPublies = useMemo(() => instantane === "[]" ? [] : lireBiensPublies(), [instantane]);
  const catalogue = useMemo(() => [...biensPublics, ...biensPublies], [biensPublies]);
  const favorisBrut = useSyncExternalStore(abonnementFavoris, instantaneFavoris, () => "[]");
  const favoris = useMemo(() => lireFavoris(favorisBrut), [favorisBrut]);
  const [recherche, setRecherche] = useState("");
  const [operation, setOperation] = useState("Tous");
  const [categorie, setCategorie] = useState("Tous");
  const [ville, setVille] = useState("Toutes");
  const [natureTerrain, setNatureTerrain] = useState("Toutes");
  const [tri, setTri] = useState("pertinence");
  const [bienCarteId, setBienCarteId] = useState(biensPublics[0]?.id ?? "");

  const resultats = useMemo(() => {
    const filtres = catalogue.filter((b) =>
      (operation === "Tous" || b.operation === operation) &&
      (categorie === "Tous" || b.categorie === categorie) &&
      (ville === "Toutes" || b.ville === ville) &&
      (natureTerrain === "Toutes" || b.natureTerrain === natureTerrain) &&
      `${b.titre} ${b.ville} ${b.quartier} ${b.categorie} ${b.natureTerrain ?? ""} ${b.detail}`.toLowerCase().includes(recherche.toLowerCase())
    );
    if (tri === "titre") filtres.sort((a,b) => a.titre.localeCompare(b.titre, "fr"));
    if (tri === "ville") filtres.sort((a,b) => a.ville.localeCompare(b.ville, "fr") || a.titre.localeCompare(b.titre, "fr"));
    return filtres;
  }, [catalogue, recherche, operation, categorie, ville, natureTerrain, tri]);

  const bienCarte = resultats.find((b) => b.id === bienCarteId) ?? resultats[0];
  const reinitialiser = () => { setRecherche(""); setOperation("Tous"); setCategorie("Tous"); setVille("Toutes"); setNatureTerrain("Toutes"); setTri("pertinence"); };

  return (
    <main className="min-h-screen bg-[#f7f9fc] text-slate-900">
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
          <Link href="/" className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-800 font-black text-white">C</span><span><b className="block text-sm tracking-[.18em]">COFIS</b><span className="block text-[9px] font-semibold tracking-[.25em] text-blue-700">IMMOBILIER</span></span></Link>
          <div className="flex items-center gap-3"><Link href="/biens/recents" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"><ClockIcon/> Récents</Link><Link href="/biens/favoris" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"><Heart size={14}/> Favoris <span className="rounded-full bg-blue-50 px-1.5 py-0.5 text-[10px] text-blue-800">{favoris.length}</span></Link><Link href="/connexion" className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100">Connexion</Link><Link href="/inscription" className="rounded-lg bg-blue-800 px-4 py-3 text-[11px] font-bold text-white transition hover:bg-blue-900">Espace client</Link></div>
        </div>
      </header>

      <section className="relative isolate flex min-h-[390px] items-center overflow-hidden bg-[#07152e] px-5 py-20 text-white sm:px-8 lg:min-h-[470px] lg:px-12 lg:py-24">
        <div className="absolute inset-0 -z-20 scale-[1.02] bg-cover bg-center brightness-[.92] saturate-[1.08]" style={{backgroundImage:"url(https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2200&q=90)"}}/>
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(4,13,30,.72)_0%,rgba(4,13,30,.43)_48%,rgba(4,13,30,.12)_100%),linear-gradient(0deg,rgba(4,13,30,.32)_0%,transparent_58%)]"/>
        <div className="mx-auto max-w-[1440px]">
          <Link href="/" className="inline-flex items-center gap-2 text-[11px] font-semibold text-blue-200 transition hover:text-white"><ArrowLeft size={14}/> Accueil</Link>
          <div className="mt-10 grid items-end gap-8 lg:grid-cols-[1fr_auto]">
            <div className="max-w-3xl"><p className="text-[10px] font-bold uppercase tracking-[.25em] text-blue-300">Le catalogue COFIS</p><h1 className="mt-4 text-5xl font-semibold leading-[1.04] tracking-[-.055em] sm:text-6xl">Un lieu pour<br/><span className="font-light italic text-blue-200">votre prochain chapitre.</span></h1><p className="mt-6 max-w-xl text-sm leading-7 text-white/70">Terrains, maisons, appartements et immeubles présentés et suivis par notre équipe.</p></div>
            <div className="flex gap-8 border-l border-white/20 pl-7"><div><p className="text-2xl font-semibold">{catalogue.length.toString().padStart(2,"0")}</p><p className="mt-1 text-[9px] uppercase tracking-wider text-white/55">Biens au catalogue</p></div><div><p className="text-2xl font-semibold">COFIS</p><p className="mt-1 text-[9px] uppercase tracking-wider text-white/55">Gestion des annonces</p></div></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        <div className="space-y-8">
          <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-xs font-bold"><SlidersHorizontal size={15} className="text-blue-700"/> Affiner la recherche</h2><button onClick={reinitialiser} className="text-[10px] font-semibold text-blue-700 hover:text-blue-900">Effacer les filtres</button></div>
            <label htmlFor="recherche-bien" className="mt-5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">Rechercher un bien</label>
            <div className="relative mt-2"><Search size={16} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"/><input id="recherche-bien" type="search" value={recherche} onChange={(e)=>setRecherche(e.target.value)} placeholder="Saisissez une ville, un quartier ou un type de bien..." className="h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"/></div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block min-w-0"><span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Opération</span><select value={operation} onChange={(e)=>setOperation(e.target.value)} className="mt-2 h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"><option>Tous</option><option>Vente</option><option>Location</option></select></label>
              <label className="block min-w-0"><span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Type de bien</span><select value={categorie} onChange={(e)=>{setCategorie(e.target.value);if(e.target.value!=="Terrain")setNatureTerrain("Toutes");}} className="mt-2 h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"><option>Tous</option><option>Terrain</option><option>Maison</option><option>Appartement</option><option>Immeuble</option></select></label>
              <label className="block min-w-0"><span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Ville</span><select value={ville} onChange={(e)=>setVille(e.target.value)} className="mt-2 h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"><option value="Toutes">Toutes les villes</option><option>Yaoundé</option><option>Douala</option><option>Kribi</option></select></label>
              <label className="block min-w-0"><span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Vocation du terrain</span><select value={natureTerrain} onChange={(e)=>setNatureTerrain(e.target.value)} className="mt-2 h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"><option value="Toutes">Toutes</option><option>Résidentiel</option><option>Commercial</option><option>Agricole</option><option>Mixte</option></select></label>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.22em] text-blue-700">À découvrir</p><h2 className="mt-2 text-2xl font-semibold tracking-tight">Les biens disponibles à explorer</h2></div><div className="flex flex-wrap items-center gap-3"><p className="text-[11px] text-slate-500">{resultats.length} résultat{resultats.length>1?"s":""}</p><label className="flex items-center gap-2 text-[10px] font-semibold text-slate-500">Trier par<select value={tri} onChange={e=>setTri(e.target.value)} className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-[10px] text-slate-700 outline-none focus:border-blue-500"><option value="pertinence">Ordre initial</option><option value="titre">Nom du bien</option><option value="ville">Ville</option></select></label></div></div>
            {resultats.length ? <div className="mt-7 grid gap-6 sm:grid-cols-2">{resultats.map((b)=><article key={b.id} className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10"><Link href={`/biens/${b.id}`} className="block"><div className="relative h-[250px] overflow-hidden bg-slate-100"><div className="absolute inset-0 bg-cover bg-center transition duration-700 group-hover:scale-105" style={{backgroundImage:`url(${b.image})`}}/><div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent"/><span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-2 text-[9px] font-bold uppercase tracking-wider text-slate-800">{b.operation}</span><span className="absolute bottom-4 left-4 rounded-full bg-slate-950/55 px-3 py-2 text-[9px] font-semibold text-white backdrop-blur">{b.categorie}</span><span className="absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-blue-900 transition group-hover:rotate-45"><ArrowUpRight size={16}/></span></div><div className="p-5"><p className="flex items-center gap-1.5 text-[10px] text-slate-400"><MapPin size={12} className="text-blue-700"/>{b.quartier}, {b.ville} <span>· secteur indicatif</span></p><h3 className="mt-3 text-lg font-semibold tracking-tight">{b.titre}</h3><p className="mt-2 text-xs leading-6 text-slate-500">{b.detail}</p>{b.natureTerrain&&<span className="mt-3 inline-flex rounded-md bg-slate-100 px-2 py-1 text-[9px] font-semibold text-slate-600">Vocation : {b.natureTerrain}</span>}<div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4"><span className="text-xs font-bold text-blue-800">{b.prix}</span><span className="text-[10px] font-bold text-slate-400">Voir le détail <ChevronRightIcon/></span></div></div></Link><button type="button" onClick={()=>basculerFavori(b.id)} aria-label={favoris.includes(b.id)?"Retirer des favoris":"Ajouter aux favoris"} aria-pressed={favoris.includes(b.id)} className={`absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full shadow-lg transition hover:scale-105 ${favoris.includes(b.id)?"bg-blue-800 text-white":"bg-white/95 text-slate-700 hover:text-blue-800"}`}><Heart size={17} fill={favoris.includes(b.id)?"currentColor":"none"}/></button></article>)}</div> : <div className="mt-7 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"><Search className="mx-auto text-slate-300" size={30}/><h3 className="mt-4 font-semibold">Aucun bien ne correspond à votre recherche</h3><p className="mt-2 text-xs text-slate-500">Essayez de modifier les filtres sélectionnés.</p><button onClick={reinitialiser} className="mt-5 rounded-lg bg-blue-800 px-4 py-3 text-xs font-bold text-white">Effacer les filtres</button></div>}
            <p className="mt-6 text-[10px] leading-5 text-slate-400">Les fiches de démonstration sont fictives. Les annonces ajoutées depuis l’espace COFIS apparaissent ici uniquement dans le navigateur où elles ont été préparées : cette publication locale ne constitue pas une mise en ligne réelle ni une diffusion aux autres visiteurs. Les annonces réelles seront gérées et publiées exclusivement par COFIS IMMOBILIER.</p>
          </div>
        </div>

        <section className="mt-16 overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
          <div className="grid lg:grid-cols-[.75fr_1.25fr]">
            <div className="flex flex-col justify-center bg-[#edf3fc] p-6 sm:p-9"><p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.2em] text-blue-700"><MapPin size={14}/> Carte intégrée</p><h2 className="mt-3 text-2xl font-semibold tracking-tight">Explorez le secteur.</h2><p className="mt-3 text-xs leading-6 text-slate-600">Choisissez un bien pour afficher son quartier. Le repère est volontairement approximatif afin de préserver la localisation exacte.</p><label htmlFor="bien-carte" className="mt-6 text-[10px] font-bold uppercase tracking-wider text-slate-500">Bien à localiser</label><select id="bien-carte" value={bienCarte?.id??""} onChange={(e)=>setBienCarteId(e.target.value)} disabled={!resultats.length} className="mt-2 h-12 w-full rounded-lg border border-blue-200 bg-white px-3 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500">{resultats.map((b)=><option key={b.id} value={b.id}>{b.titre} — {b.quartier}, {b.ville}</option>)}</select>{bienCarte&&<p className="mt-4 text-[10px] text-slate-500">{bienCarte.quartier}, {bienCarte.ville} · position de secteur uniquement</p>}</div>
            {bienCarte?<div className="relative min-h-[330px] bg-slate-100 sm:min-h-[430px]"><iframe key={bienCarte.id} title={`Carte approximative de ${bienCarte.titre}`} src={urlCarteIntegree(bienCarte)} className="h-full min-h-[330px] w-full border-0 sm:min-h-[430px]" loading="lazy" referrerPolicy="no-referrer-when-downgrade"/><a href={urlCarteSecteur(bienCarte.quartier,bienCarte.ville)} target="_blank" rel="noreferrer" className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-3 text-[10px] font-bold text-blue-800 shadow-lg">Explorer le quartier <ExternalLink size={12}/></a></div>:<div className="flex min-h-[330px] items-center justify-center bg-slate-50 p-8 text-center text-xs text-slate-500">La carte sera disponible après réinitialisation des filtres.</div>}
          </div>
          <div className="border-t border-slate-100 px-6 py-4 sm:px-9"><p className="text-[10px] leading-5 text-slate-500">Carte OpenStreetMap. Le marqueur indique une zone approximative du quartier, jamais les coordonnées GPS exactes du terrain ou du bâtiment. Les coordonnées exactes peuvent être demandées à COFIS après prise de contact et examen de la demande.</p></div>
        </section>
      </section>

      <footer className="border-t border-slate-200 bg-white px-5 py-8 sm:px-8 lg:px-12"><div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4"><Link href="/" className="text-xs font-black tracking-[.18em] text-slate-800">COFIS IMMOBILIER</Link><p className="text-[10px] text-slate-400">© {new Date().getFullYear()} COFIS IMMOBILIER</p><Link href="/inscription" className="text-xs font-semibold text-blue-700">Contacter COFIS <ArrowRight className="ml-1 inline" size={13}/></Link></div></footer>
    </main>
  );
}

function ClockIcon() {\n  return <span aria-hidden="true">◷</span>;\n}\n\nfunction ChevronRightIcon() {
  return <ArrowRight className="ml-1 inline transition group-hover:translate-x-1" size={13}/>;
}
