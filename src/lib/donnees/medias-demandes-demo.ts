export type MediaDemandeReference = {
  id: string;
  demandeId: string;
  nom: string;
  type: string;
  taille: number;
};

export type MediaDemande = MediaDemandeReference & { fichier: Blob };

const BASE = "cofis-medias-demandes-demo";
const MAGASIN = "fichiers";

function ouvrirBase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("Le stockage de fichiers n’est pas disponible dans ce navigateur."));
      return;
    }
    const requete = indexedDB.open(BASE, 1);
    requete.onupgradeneeded = () => {
      const base = requete.result;
      if (!base.objectStoreNames.contains(MAGASIN)) {
        const magasin = base.createObjectStore(MAGASIN, { keyPath: "id" });
        magasin.createIndex("demandeId", "demandeId", { unique: false });
      }
    };
    requete.onsuccess = () => resolve(requete.result);
    requete.onerror = () => reject(requete.error ?? new Error("Ouverture du stockage impossible."));
  });
}

export async function enregistrerMediasDemande(demandeId: string, fichiers: File[]): Promise<MediaDemandeReference[]> {
  if (fichiers.length === 0) return [];
  const base = await ouvrirBase();
  try {
    const medias = fichiers.map((fichier, index) => ({
      id: `${demandeId}-MEDIA-${index + 1}`,
      demandeId,
      nom: fichier.name,
      type: fichier.type,
      taille: fichier.size,
      fichier
    }));
    await new Promise<void>((resolve, reject) => {
      const transaction = base.transaction(MAGASIN, "readwrite");
      const magasin = transaction.objectStore(MAGASIN);
      medias.forEach(media => magasin.put(media));
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("Enregistrement des fichiers impossible."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Enregistrement des fichiers interrompu."));
    });
    return medias.map(media => ({ id: media.id, demandeId: media.demandeId, nom: media.nom, type: media.type, taille: media.taille }));
  } finally {
    base.close();
  }
}

export async function chargerMediasDemande(demandeId: string): Promise<MediaDemande[]> {
  const base = await ouvrirBase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = base.transaction(MAGASIN, "readonly");
      const index = transaction.objectStore(MAGASIN).index("demandeId");
      const requete = index.getAll(demandeId);
      requete.onsuccess = () => resolve(requete.result as MediaDemande[]);
      requete.onerror = () => reject(requete.error ?? new Error("Lecture des fichiers impossible."));
    });
  } finally {
    base.close();
  }
}
