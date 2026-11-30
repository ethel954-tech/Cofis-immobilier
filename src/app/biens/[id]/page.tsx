"use client";

import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, BedDouble, Building2, CheckCircle2, Heart, Link2, MapPin, Maximize2, PlayCircle, ShieldCheck } from "lucide-react";
import { biensPublics } from "@/lib/donnees/catalogue-public";
import { abonnementAnnoncesPubliques, instantaneAnnoncesPubliques, lireBiensPublies } from "@/lib/donnees/annonces-publiques-demo";
import { abonnementFavoris, basculerFavori, instantaneFavoris, lireFavoris } from "@/lib/donnees/favoris-publics-demo";
import { ajouterBienConsulte } from "@/lib/donnees/biens-consultes-demo";

function urlCarteDuSecteur(bien: (typeof biensPublics)[number]): string {
  const { latitude, longitude } = bien.localisationApproximative;
  const bbox = [longitude - 0.025, latitude - 0.018, longitude + 0.025, latitude + 0.018].join(",");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude},${longitude}`;
}

export default function DetailBien() {
  const params = useParams<{ id: string }>();
  const [partageEtat, setPartageEtat] = useState("");
  const instantane = useSyncExternalStore(abonnementAnnoncesPubliques, instantaneAnnoncesPubliques, () => "[]");
  const biensPublies = useMemo(() => instantane === "[]" ? [] : lireBiensPublies(), [instantane]);
  const favorisBrut = useSyncExternalStore(abonnementFavoris, instantaneFavoris, () => "[]");
  const favoris = useMemo(() => lireFavoris(favorisBrut), [favorisBrut]);
  const bien = [...biensPublics, ...biensPublies].find((item) => item.id === params.id);
  useEffect(() => { if (bien) ajouterBienConsulte(bien.id); }, [bien?.id]);

  async function partagerBien() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: bien?.titre ?? "Bien COFIS IMMOBILIER", text: "Découvrez ce bien présenté par COFIS IMMOBILIER.", url });
        setPartageEtat("Lien partagé.");
      } else {
        await navigator.clipboard.writeText(url);
        setPartageEtat("Lien copié.");
      }
    } catch (erreur) {
      if (erreur instanceof Error && erreur.name === "AbortError") return;
      try { await navigator.clipboard.writeText(url); setPartageEtat("Lien copié."); }
      catch { setPartageEtat("Partage indisponible sur ce navigateur."); }
    }
  }

  if (!bien) return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 text-center"><div><p className="text-sm font-semibold text-slate-700">Ce bien n’est pas disponible dans cette démonstration.</p><Link href="/biens" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-blue-700"><ArrowLeft size={16}/> Retour au catalogue</Link></div></main>;

  return (
    <main className="min-h-screen bg-[#f7f9fc] text-slate-900">
      <header className="border-b border-slate-200/80 bg-white"><div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-5 sm:px-8 lg:px-12"><Link href="/" className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-800 font-black text-white">C</span><span><b className="block text-sm tracking-[.18em]">COFIS</b><span className="block text-[9px] font-semibold tracking-[.25em] text-blue-700">IMMOBILIER</span></span></Link><div className="flex items-center gap-3"><Link href="/connexion" className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100">Connexion</Link><Link href="/inscription" className="rounded-lg bg-blue-800 px-4 py-3 text-[11px] font-bold text-white hover:bg-blue-900">Espace client</Link></div></div></header>

      <section className="mx-auto max-w-[1440px] px-5 pt-8 sm:px-8 lg:px-12 lg:pt-12">
        <Link href="/biens" className="inline-flex items-center gap-2 text-[11px] font-semibold text-slate-500 transition hover:text-blue-700"><ArrowLeft size={14}/> Retour au catalogue</Link>
        <div className="mt-7 flex flex-wrap items-end justify-between gap-5"><div><div className="flex flex-wrap gap-2"><span className="rounded-full bg-blue-100 px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-blue-800">{bien.operation}</span><span className="rounded-full bg-slate-200 px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-700">{bien.categorie}</span>{bien.categorie==="Terrain"&&<span className="rounded-full bg-amber-100 px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-amber-800">Exemple fictif</span>}</div><h1 className="mt-4 text-3xl font-semibold tracking-[-.04em] sm:text-5xl">{bien.titre}</h1><p className="mt-3 flex items-center gap-2 text-xs text-slate-500"><MapPin size={15} className="text-blue-700"/>{bien.quartier}, {bien.ville} <span className="text-slate-400">· secteur indicatif</span></p></div><div className="rounded-xl border border-slate-200 bg-white px-5 py-3"><p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Prix indicatif</p><p className="mt-1 text-lg font-bold text-blue-800">{bien.prix}</p></div></div>

        <div className="mt-8 grid gap-3 md:grid-cols-[1.7fr_1fr]"><div className="relative min-h-[300px] overflow-hidden rounded-2xl bg-slate-200 md:min-h-[550px]"><Image src={bien.images[0]} alt={bien.titre} fill priority unoptimized sizes="(min-width: 768px) 65vw, 100vw" className="object-cover transition duration-700 hover:scale-[1.02]"/></div><div className="grid grid-cols-2 gap-3 md:grid-cols-1"><div className="relative min-h-[145px] overflow-hidden rounded-2xl bg-slate-200 md:min-h-0"><Image src={bien.images[1]} alt={bien.titre+" — vue complémentaire"} fill unoptimized sizes="(min-width: 768px) 35vw, 50vw" className="object-cover"/></div><div className="relative min-h-[145px] overflow-hidden rounded-2xl bg-slate-200 md:min-h-0"><Image src={bien.images[2]} alt={bien.titre+" — autre vue"} fill sizes="(min-width: 768px) 35vw, 50vw" className="object-cover"/><span className="absolute bottom-4 right-4 rounded-lg bg-slate-950/75 px-3 py-2 text-[10px] font-bold text-white">Galerie · 3 visuels</span></div></div></div>
        <p className="mt-3 text-[10px] text-slate-400">Visuels illustratifs de démonstration — ils ne représentent pas nécessairement le bien réel.</p>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_370px] lg:px-12 lg:py-16">
        <div className="space-y-7">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><p className="text-[10px] font-bold uppercase tracking-[.22em] text-blue-700">Présentation</p><h2 className="mt-3 text-2xl font-semibold tracking-tight">À propos de ce bien</h2><p className="mt-4 text-sm leading-8 text-slate-600">{bien.description}</p><div className="mt-8 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-3"><div className="flex items-center gap-3"><Maximize2 className="text-blue-700" size={19}/><div><p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">Surface</p><p className="mt-1 text-xs font-semibold">{bien.surface}</p></div></div><div className="flex items-center gap-3"><BedDouble className="text-blue-700" size={19}/><div><p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">Configuration</p><p className="mt-1 text-xs font-semibold">{bien.pieces}</p></div></div><div className="flex items-center gap-3"><Building2 className="text-blue-700" size={19}/><div><p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">Catégorie</p><p className="mt-1 text-xs font-semibold">{bien.categorie}</p></div></div></div>{bien.natureTerrain&&<p className="mt-5 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">Vocation indicative : <strong>{bien.natureTerrain}</strong>. À confirmer par COFIS.</p>}</article>

          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="flex flex-wrap items-start justify-between gap-4 p-6 sm:p-8"><div><p className="text-[10px] font-bold uppercase tracking-[.22em] text-blue-700">Localisation</p><h2 className="mt-2 text-xl font-semibold">{bien.quartier}, {bien.ville}</h2><p className="mt-2 max-w-xl text-xs leading-6 text-slate-500">Le repère ci-dessous situe la ville ou le secteur de manière approximative, pas la position GPS exacte de la propriété. Vous pouvez demander les coordonnées exactes à COFIS.</p></div><span className="rounded-full bg-blue-50 px-3 py-2 text-[9px] font-bold text-blue-800">Position approximative</span></div><div className="h-[300px] bg-slate-100 sm:h-[390px]"><iframe title={`Carte OpenStreetMap — ${bien.ville}, Cameroun`} src={urlCarteDuSecteur(bien)} className="h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade"/></div><p className="px-6 py-4 text-[10px] leading-5 text-slate-500">Carte OpenStreetMap · les coordonnées exactes ne sont jamais affichées publiquement. Leur communication dépend d’une prise de contact et de l’examen de votre demande par COFIS.</p></article>

          <article className="overflow-hidden rounded-2xl bg-[#091a35] p-6 text-white sm:p-8"><div className="flex items-center gap-3"><PlayCircle className="text-blue-300" size={24}/><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-300">Présentation vidéo</p><h2 className="mt-1 text-lg font-semibold">Découvrez le bien en mouvement</h2></div></div><div className="mt-6 flex min-h-[190px] flex-col items-center justify-center rounded-xl border border-white/10 bg-white/[.04] px-5 text-center"><PlayCircle size={38} className="text-white/30"/><p className="mt-3 text-sm font-semibold text-white/80">Vidéo non disponible pour le moment</p><p className="mt-2 max-w-md text-xs leading-6 text-white/50">Une vidéo sera affichée ici lorsque COFIS aura ajouté un média vérifié pour ce bien.</p></div></article>

          <article className="rounded-2xl border border-blue-100 bg-blue-50 p-6"><div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 text-blue-700" size={19}/><div><h2 className="text-sm font-bold text-slate-800">Une annonce gérée par COFIS</h2><p className="mt-2 text-xs leading-6 text-slate-600">Les informations, la disponibilité et les conditions sont à confirmer auprès de notre équipe. COFIS gère la présentation et la mise à jour de ses annonces.</p></div></div></article>
        </div>

        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-6"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-700">Votre projet commence ici</p><h2 className="mt-3 text-2xl font-semibold leading-tight tracking-tight">Intéressé par ce bien ?</h2><p className="mt-3 text-xs leading-6 text-slate-500">Échangez avec COFIS pour obtenir plus d’informations, demander les coordonnées exactes ou organiser une visite.</p><div className="mt-6 rounded-xl bg-slate-50 p-4"><p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Référence</p><p className="mt-1 text-sm font-bold">{bien.id.toUpperCase()}</p><p className="mt-4 text-[9px] font-bold uppercase tracking-wider text-slate-400">Localisation</p><p className="mt-1 text-xs font-semibold">{bien.ville} · {bien.quartier}</p></div><button type="button" onClick={()=>basculerFavori(bien.id)} aria-pressed={favoris.includes(bien.id)} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 px-5 py-3.5 text-xs font-bold text-blue-800 transition hover:bg-blue-50"><Heart size={15} fill={favoris.includes(bien.id)?"currentColor":"none"}/>{favoris.includes(bien.id)?"Retirer de mes favoris":"Ajouter à mes favoris"}</button><button type="button" onClick={partagerBien} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"><Link2 size={14}/> Partager cette fiche</button>{partageEtat&&<p role="status" className="mt-2 text-center text-[10px] text-blue-700">{partageEtat}</p>}<Link href={`/biens/${bien.id}/contact`} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-800 px-5 py-4 text-xs font-bold text-white transition hover:-translate-y-0.5 hover:bg-blue-900">Demander des informations <ArrowRight size={15}/></Link><p className="mt-3 text-center text-[10px] leading-5 text-slate-400">Prototype local : la demande est enregistrée dans ce navigateur, sans transmission à COFIS.</p><div className="mt-6 border-t border-slate-100 pt-5"><p className="flex items-center gap-2 text-[10px] font-semibold text-slate-600"><CheckCircle2 size={14} className="text-blue-700"/> Suivi par notre équipe</p><p className="mt-2 flex items-center gap-2 text-[10px] font-semibold text-slate-600"><MapPin size={14} className="text-blue-700"/> Localisation protégée</p></div><Link href="/biens" className="mt-6 inline-flex items-center gap-2 text-[10px] font-bold text-blue-700 hover:text-blue-900">Voir les autres biens <ArrowUpRight size={13}/></Link></aside>
      </section>

      <footer className="border-t border-slate-200 bg-white px-5 py-8 sm:px-8 lg:px-12"><div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4"><Link href="/" className="text-xs font-black tracking-[.18em] text-slate-800">COFIS IMMOBILIER</Link><p className="text-[10px] text-slate-400">© {new Date().getFullYear()} COFIS IMMOBILIER</p><Link href="/biens" className="text-xs font-semibold text-blue-700">Voir tous les biens <ArrowRight className="ml-1 inline" size={13}/></Link></div></footer>
    </main>
  );
}
