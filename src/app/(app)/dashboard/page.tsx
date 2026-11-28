"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  CircleAlert,
  FileText,
  Home,
  MapPin,
  Plus,
  UserRound,
  Users,
  Wrench
} from "lucide-react";
import { CadreApplication } from "@/components/layout/CadreApplication";
import { depotProprietairesDemo, type Proprietaire } from "@/lib/donnees/proprietaires";
import { depotImmeublesDemo, type Immeuble } from "@/lib/donnees/immeubles";
import { depotUnitesDemo, type Unite } from "@/lib/donnees/unites";
import { depotLocatairesDemo, type Locataire } from "@/lib/donnees/locataires";
import { depotBauxDemo, type Bail } from "@/lib/donnees/baux";
import { depotMaintenanceDemo, type Intervention } from "@/lib/donnees/maintenance";

type DonneesTableau = {
  proprietaires: Proprietaire[];
  immeubles: Immeuble[];
  unites: Unite[];
  locataires: Locataire[];
  baux: Bail[];
  maintenance: Intervention[];
};

const donneesVides: DonneesTableau = {
  proprietaires: [],
  immeubles: [],
  unites: [],
  locataires: [],
  baux: [],
  maintenance: []
};

function compter<T extends { statut: string }>(elements: T[], statut: string) {
  return elements.filter((element) => element.statut === statut).length;
}

const raccourcis = [
  { href: "/proprietaires", titre: "Propriétaires", description: "Fiches et coordonnées", icone: UserRound },
  { href: "/immeubles", titre: "Immeubles", description: "Patrimoine immobilier", icone: Building2 },
  { href: "/unites", titre: "Unités", description: "Appartements et locaux", icone: Home },
  { href: "/locataires", titre: "Locataires", description: "Dossiers et statuts", icone: Users },
  { href: "/baux", titre: "Baux", description: "Contrats enregistrés", icone: FileText },
  { href: "/maintenance", titre: "Maintenance", description: "Interventions signalées", icone: Wrench }
];

export default function PageTableauDeBord() {
  const [donnees, setDonnees] = useState<DonneesTableau>(donneesVides);
  const [initialise, setInitialise] = useState(false);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    let actif = true;

    void Promise.all([
      depotProprietairesDemo.lister(),
      depotImmeublesDemo.lister(),
      depotUnitesDemo.lister(),
      depotLocatairesDemo.lister(),
      depotBauxDemo.lister(),
      depotMaintenanceDemo.lister()
    ]).then(([proprietaires, immeubles, unites, locataires, baux, maintenance]) => {
      if (!actif) return;
      setDonnees({ proprietaires, immeubles, unites, locataires, baux, maintenance });
    }).catch(() => {
      if (actif) setErreur(true);
    }).finally(() => {
      if (actif) setInitialise(true);
    });

    return () => { actif = false; };
  }, []);

  const stats = useMemo(() => {
    const totalUnites = donnees.unites.length;
    const occupees = compter(donnees.unites, "Occupée");
    const disponibles = compter(donnees.unites, "Disponible");
    const maintenanceUnites = compter(donnees.unites, "En maintenance");
    const inactives = compter(donnees.unites, "Inactive");
    const ouvertes = donnees.maintenance.filter((item) => item.statut !== "Terminée");
    const urgentes = ouvertes.filter((item) => item.priorite === "Urgente");
    return {
      totalUnites,
      occupees,
      disponibles,
      maintenanceUnites,
      inactives,
      tauxOccupation: totalUnites > 0 ? Math.round((occupees / totalUnites) * 100) : 0,
      locatairesActifs: compter(donnees.locataires, "Actif"),
      bauxActifs: compter(donnees.baux, "Actif"),
      ouvertes,
      urgentes
    };
  }, [donnees]);

  const repartitionVilles = useMemo(() => {
    const villes = new Map<string, number>();
    donnees.immeubles.forEach((immeuble) => {
      const ville = immeuble.ville.trim() || "Ville non précisée";
      villes.set(ville, (villes.get(ville) ?? 0) + 1);
    });
    return [...villes.entries()].sort((a, b) => b[1] - a[1]);
  }, [donnees.immeubles]);

  const interventionsAffichees = useMemo(
    () => [...stats.ouvertes].sort((a, b) => {
      if (a.priorite === "Urgente" && b.priorite !== "Urgente") return -1;
      if (b.priorite === "Urgente" && a.priorite !== "Urgente") return 1;
      return b.dateSignalement.localeCompare(a.dateSignalement);
    }).slice(0, 4),
    [stats.ouvertes]
  );

  const cartesIndicateurs = [
    { titre: "Propriétaires", valeur: donnees.proprietaires.length, note: "Dossiers enregistrés", icone: Users, couleur: "bg-blue-50 text-blue-700" },
    { titre: "Immeubles", valeur: donnees.immeubles.length, note: "Biens référencés", icone: Building2, couleur: "bg-indigo-50 text-indigo-700" },
    { titre: "Unités", valeur: stats.totalUnites, note: `${stats.occupees} occupée(s) · ${stats.disponibles} disponible(s)`, icone: Home, couleur: "bg-sky-50 text-sky-700" },
    { titre: "Locataires actifs", valeur: stats.locatairesActifs, note: "Selon le statut déclaré", icone: UserRound, couleur: "bg-violet-50 text-violet-700" }
  ];

  return (
    <CadreApplication>
      <div className="space-y-6 pb-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 px-6 py-7 text-white shadow-lg shadow-blue-950/10 sm:px-8 sm:py-8">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[36px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-32 right-1/4 h-64 w-64 rounded-full bg-blue-400/10 blur-3xl" />
          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                COFIS IMMOBILIER
                <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] tracking-normal text-blue-100">Espace Direction</span>
              </div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Vue d’ensemble du patrimoine</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100/80">Un aperçu des biens, des unités, des dossiers locataires et des opérations à suivre.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/immeubles" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-blue-950 shadow-sm transition hover:bg-blue-50">
                <Plus size={15} /> Ajouter un immeuble
              </Link>
              <Link href="/unites" className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/15">
                Voir les unités <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Indicateurs clés</h2>
            <p className="mt-1 text-xs text-slate-500">Volumes issus des registres de démonstration.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-semibold text-amber-800">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Données locales de démonstration
          </span>
        </div>

        {erreur && (
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
            Certaines données n’ont pas pu être chargées. Actualisez la page pour réessayer.
          </div>
        )}

        <section aria-label="Indicateurs clés" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {cartesIndicateurs.map((indicateur) => {
            const Icone = indicateur.icone;
            return (
              <article key={indicateur.titre} className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-slate-500">{indicateur.titre}</p>
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${indicateur.couleur}`}><Icone size={18} strokeWidth={1.8} /></span>
                </div>
                <p className="mt-5 text-3xl font-semibold tracking-tight text-slate-950">{initialise ? indicateur.valeur : "—"}</p>
                <p className="mt-1 text-[11px] text-slate-400">{initialise ? indicateur.note : "Chargement…"}</p>
              </article>
            );
          })}
        </section>

        <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Occupation des unités</h2>
                <p className="mt-1 text-xs text-slate-500">Répartition selon le statut enregistré dans chaque fiche.</p>
              </div>
              <Link href="/unites" className="text-xs font-semibold text-blue-700 hover:text-blue-900">Gérer les unités <ArrowUpRight size={13} className="ml-1 inline" /></Link>
            </div>
            <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="flex shrink-0 items-center justify-center">
                <div className="relative flex h-36 w-36 items-center justify-center rounded-full" style={{ background: `conic-gradient(#2563eb 0% ${initialise ? stats.tauxOccupation : 0}%, #e2e8f0 ${initialise ? stats.tauxOccupation : 0}% 100%)` }}>
                  <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
                    <span className="text-3xl font-semibold tracking-tight text-slate-950">{initialise ? `${stats.tauxOccupation}%` : "—"}</span>
                    <span className="mt-0.5 text-[10px] text-slate-400">occupées</span>
                  </div>
                </div>
              </div>
              <div className="min-w-0 flex-1 space-y-4">
                {[
                  { label: "Occupées", valeur: stats.occupees, couleur: "#2563eb" },
                  { label: "Disponibles", valeur: stats.disponibles, couleur: "#0ea5e9" },
                  { label: "En maintenance", valeur: stats.maintenanceUnites, couleur: "#d97706" },
                  { label: "Inactives", valeur: stats.inactives, couleur: "#94a3b8" }
                ].map((ligne) => (
                  <div key={ligne.label}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                      <span className="flex items-center gap-2 text-slate-600"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: ligne.couleur }} />{ligne.label}</span>
                      <strong className="font-semibold tabular-nums text-slate-900">{initialise ? ligne.valeur : "—"}</strong>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: initialise && stats.totalUnites > 0 ? `${(ligne.valeur / stats.totalUnites) * 100}%` : "0%", backgroundColor: ligne.couleur }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-5 border-t border-slate-100 pt-4 text-[10px] leading-5 text-slate-400">Le taux est calculé uniquement à partir des unités présentes dans le registre local. Les unités inactives restent distinctes des unités disponibles.</p>
          </article>

          <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Patrimoine par ville</h2>
                <p className="mt-1 text-xs text-slate-500">Nombre d’immeubles référencés.</p>
              </div>
              <MapPin size={18} className="text-slate-400" />
            </div>
            <div className="mt-5 space-y-4">
              {initialise && repartitionVilles.length > 0 ? repartitionVilles.map(([ville, nombre]) => (
                <div key={ville}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{ville}</span>
                    <span className="tabular-nums text-slate-500">{nombre} immeuble(s)</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500" style={{ width: `${(nombre / Math.max(...repartitionVilles.map((item) => item[1]))) * 100}%` }} />
                  </div>
                </div>
              )) : <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">{initialise ? "Aucun immeuble enregistré." : "Chargement…"}</p>}
            </div>
            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between text-xs"><span className="text-slate-500">Baux au statut actif</span><strong className="text-slate-900">{initialise ? stats.bauxActifs : "—"}</strong></div>
              <div className="mt-3 flex items-center justify-between text-xs"><span className="text-slate-500">Total des dossiers locataires</span><strong className="text-slate-900">{initialise ? donnees.locataires.length : "—"}</strong></div>
            </div>
          </article>
        </section>

        <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Interventions à suivre</h2>
                <p className="mt-1 text-xs text-slate-500">Les signalements urgents apparaissent en priorité.</p>
              </div>
              <Link href="/maintenance" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900">Ouvrir le registre <ArrowRight size={14} /></Link>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-[11px] text-slate-500">Non terminées</p>
                <p className="mt-1 text-2xl font-semibold text-slate-950">{initialise ? stats.ouvertes.length : "—"}</p>
              </div>
              <div className="rounded-xl bg-amber-50 p-4">
                <p className="text-[11px] text-amber-800">Priorité urgente</p>
                <p className="mt-1 text-2xl font-semibold text-amber-950">{initialise ? stats.urgentes.length : "—"}</p>
              </div>
            </div>
            {initialise && interventionsAffichees.length > 0 ? (
              <ul className="mt-3 divide-y divide-slate-100">
                {interventionsAffichees.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800">{item.reference} <span className="font-normal text-slate-400">· {item.categorie}</span></p>
                      <p className="mt-1 truncate text-[11px] text-slate-500">{item.immeuble} · {item.logement}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${item.priorite === "Urgente" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-600"}`}>{item.priorite}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-4 rounded-xl bg-slate-50 p-4 text-xs text-slate-500">{initialise ? "Aucune intervention ouverte." : "Chargement des interventions…"}</p>}
          </article>

          <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={18} className="text-blue-600" />
              <h2 className="text-sm font-semibold text-slate-900">Repères de gestion</h2>
            </div>
            <div className="mt-5 space-y-2.5">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"><span className="text-xs text-slate-600">Baux au statut actif</span><strong className="text-sm text-slate-900">{initialise ? stats.bauxActifs : "—"}</strong></div>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"><span className="text-xs text-slate-600">Locataires prospects</span><strong className="text-sm text-slate-900">{initialise ? compter(donnees.locataires, "Prospect") : "—"}</strong></div>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"><span className="text-xs text-slate-600">Unités en maintenance</span><strong className="text-sm text-slate-900">{initialise ? stats.maintenanceUnites : "—"}</strong></div>
            </div>
            <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-900"><CircleAlert size={14} /> Indicateurs opérationnels</div>
              <p className="mt-2 text-[11px] leading-5 text-blue-900/70">Les statuts des baux et des dossiers sont affichés tels qu’ils sont saisis. Aucune échéance ou décision contractuelle n’est déduite automatiquement.</p>
            </div>
          </article>
        </section>

        <section>
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Accès aux modules</h2>
              <p className="mt-1 text-xs text-slate-500">Retrouvez rapidement les principaux espaces de travail.</p>
            </div>
            <span className="hidden text-[10px] text-slate-400 sm:inline">6 modules</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {raccourcis.map((raccourci) => {
              const Icone = raccourci.icone;
              return (
                <Link key={raccourci.href} href={raccourci.href} className="group flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Icone size={18} /></span>
                  <span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-slate-800">{raccourci.titre}</span><span className="mt-1 block text-[11px] text-slate-400">{raccourci.description}</span></span>
                  <ArrowUpRight size={15} className="text-slate-300 transition group-hover:text-blue-600" />
                </Link>
              );
            })}
          </div>
        </section>

        <p className="text-center text-[10px] text-slate-400">COFIS IMMOBILIER · Démonstration locale · Les données sont stockées dans ce navigateur.</p>
      </div>
    </CadreApplication>
  );
}
