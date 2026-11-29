"use client";

import { FileLock2, FolderOpen, ShieldAlert } from "lucide-react";

export interface DocumentAttenduDemo {
  nom: string;
  categorie: string;
  description: string;
  contexte: string;
}

interface EspaceDocumentsDemoProps {
  titre: string;
  introduction: string;
  documents: DocumentAttenduDemo[];
}

export default function EspaceDocumentsDemo({
  titre,
  introduction,
  documents
}: EspaceDocumentsDemoProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-blue-700">
            <FolderOpen size={19} />
            <p className="text-[10px] font-bold uppercase tracking-widest">Espace documentaire</p>
          </div>
          <h2 className="mt-3 text-lg font-semibold text-slate-900">{titre}</h2>
          <p className="mt-1 max-w-2xl text-xs leading-6 text-slate-500">{introduction}</p>
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[10px] font-semibold text-amber-800">
          Stockage non connecté
        </span>
      </div>

      <div className="mt-5 divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-100">
        {documents.map((document) => (
          <article key={document.nom} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <FileLock2 size={18} />
              </span>
              <div className="min-w-0">
                <h3 className="text-xs font-semibold text-slate-800">{document.nom}</h3>
                <p className="mt-1 text-[10px] text-slate-500">{document.categorie} · {document.contexte}</p>
                <p className="mt-1 text-[11px] leading-5 text-slate-500">{document.description}</p>
              </div>
            </div>
            <span className="ml-[52px] inline-flex w-fit items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1.5 text-[10px] font-medium text-slate-600 sm:ml-0">
              <ShieldAlert size={11} /> Fichier non disponible
            </span>
          </article>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-dashed border-blue-200 bg-blue-50/60 p-3">
        <p className="text-[10px] leading-5 text-blue-900">
          Ces lignes représentent les catégories de documents prévues, pas des fichiers déjà déposés. L’ajout, la consultation et le téléchargement seront activés après configuration du stockage privé et des autorisations par profil.
        </p>
      </div>
    </section>
  );
}
