export type BienPublic = {
  id: string;
  titre: string;
  categorie: "Terrain" | "Maison" | "Appartement" | "Immeuble";
  operation: "Vente" | "Location";
  ville: string;
  quartier: string;
  detail: string;
  prix: string;
  image: string;
  description: string;
  surface: string;
  pieces: string;
  images: string[];
  natureTerrain?: "Résidentiel" | "Commercial" | "Agricole" | "Mixte";
  localisationApproximative: { latitude: number; longitude: number };
  demo: true;
};

const imageTerrain = "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=85";
const imageParcelle = "https://images.unsplash.com/photo-1516156008625-3a9d6067fab5?auto=format&fit=crop&w=1200&q=85";

export const biensPublics: BienPublic[] = [
  { id:"terrain-odza", titre:"Parcelle résidentielle à Odza", categorie:"Terrain", operation:"Vente", ville:"Yaoundé", quartier:"Odza", detail:"500 m² · Secteur résidentiel", prix:"Sur demande", image:imageTerrain, description:"Exemple illustratif de parcelle destiné à présenter le type d'informations disponibles dans le catalogue. La situation, les documents et les caractéristiques devront être vérifiés par COFIS.", surface:"500 m² (indicatif)", pieces:"Terrain nu", natureTerrain:"Résidentiel", images:[imageTerrain,imageParcelle,imageTerrain], localisationApproximative:{latitude:3.7986,longitude:11.52912}, demo:true },
  { id:"terrain-ngousso", titre:"Terrain à vocation résidentielle", categorie:"Terrain", operation:"Vente", ville:"Yaoundé", quartier:"Ngousso", detail:"600 m² · Terrain nu (exemple)", prix:"Sur demande", image:imageParcelle, description:"Exemple de démonstration d'un terrain nu à vocation résidentielle. Aucune disponibilité ni caractéristique réelle n'est affirmée.", surface:"600 m² (indicatif)", pieces:"Terrain nu", natureTerrain:"Résidentiel", images:[imageParcelle,imageTerrain,imageParcelle], localisationApproximative:{latitude:3.89133,longitude:11.55175}, demo:true },
  { id:"terrain-nkolbisson", titre:"Parcelle en secteur périurbain", categorie:"Terrain", operation:"Vente", ville:"Yaoundé", quartier:"Nkolbisson", detail:"800 m² · Usage à confirmer", prix:"Sur demande", image:imageTerrain, description:"Exemple fictif destiné à illustrer une parcelle située dans un secteur périurbain. La vocation et les documents sont à confirmer par COFIS.", surface:"800 m² (indicatif)", pieces:"Terrain nu", natureTerrain:"Mixte", images:[imageTerrain,imageParcelle,imageTerrain], localisationApproximative:{latitude:3.87459,longitude:11.45259}, demo:true },
  { id:"terrain-yassa", titre:"Terrain à vocation commerciale", categorie:"Terrain", operation:"Vente", ville:"Douala", quartier:"Yassa", detail:"1 000 m² · Exemple de parcelle", prix:"Sur demande", image:imageParcelle, description:"Exemple de démonstration d'une parcelle pouvant illustrer une fiche à vocation commerciale. La destination réelle reste à vérifier.", surface:"1 000 m² (indicatif)", pieces:"Terrain nu", natureTerrain:"Commercial", images:[imageParcelle,imageTerrain,imageParcelle], localisationApproximative:{latitude:3.99133,longitude:9.81038}, demo:true },
  { id:"terrain-kribi", titre:"Terrain dans le secteur de Kribi", categorie:"Terrain", operation:"Vente", ville:"Kribi", quartier:"Centre", detail:"Parcelle · Surface à confirmer", prix:"Sur demande", image:imageParcelle, description:"Exemple illustratif de terrain dans le secteur de Kribi. La proximité du littoral, les accès et les documents ne sont pas vérifiés dans cette démonstration.", surface:"À confirmer", pieces:"Terrain nu", natureTerrain:"Résidentiel", images:[imageParcelle,imageTerrain,imageParcelle], localisationApproximative:{latitude:2.9434,longitude:9.9127}, demo:true },
  { id:"terrain-kribi-2", titre:"Parcelle à vocation mixte", categorie:"Terrain", operation:"Vente", ville:"Kribi", quartier:"Dombe", detail:"1 200 m² · Exemple de démonstration", prix:"Sur demande", image:imageTerrain, description:"Exemple fictif d'une parcelle à vocation mixte. Les limites, la superficie et la situation foncière doivent être vérifiées avant toute annonce réelle.", surface:"1 200 m² (indicatif)", pieces:"Terrain nu", natureTerrain:"Mixte", images:[imageTerrain,imageParcelle,imageTerrain], localisationApproximative:{latitude:2.95339,longitude:9.92658}, demo:true },
  { id:"villa-bastos", titre:"Villa contemporaine", categorie:"Maison", operation:"Vente", ville:"Yaoundé", quartier:"Bastos", detail:"5 chambres · Jardin · Parking", prix:"Sur demande", image:"https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=85", description:"Exemple illustratif de villa. Les caractéristiques et la disponibilité sont à confirmer auprès de COFIS.", surface:"À confirmer", pieces:"5 chambres", images:["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=85","https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85","https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1000&q=85"], localisationApproximative:{latitude:3.89047,longitude:11.50492}, demo:true },
  { id:"appartement-douala", titre:"Appartement lumineux", categorie:"Appartement", operation:"Location", ville:"Douala", quartier:"Bonapriso", detail:"3 pièces · Résidence sécurisée", prix:"Sur demande", image:"https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85", description:"Exemple illustratif d'appartement. Les conditions et la disponibilité sont à confirmer auprès de COFIS.", surface:"À confirmer", pieces:"3 pièces", images:["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=85","https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85","https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85"], localisationApproximative:{latitude:4.02562,longitude:9.69302}, demo:true },
  { id:"immeuble-akwa", titre:"Immeuble à usage mixte", categorie:"Immeuble", operation:"Vente", ville:"Douala", quartier:"Akwa", detail:"Espaces commerciaux · Bureaux", prix:"Sur demande", image:"https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=85", description:"Exemple illustratif d'immeuble urbain. Les informations complémentaires sont à confirmer par COFIS.", surface:"À confirmer", pieces:"Usage mixte", images:["https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=85","https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1000&q=85","https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1000&q=85"], localisationApproximative:{latitude:4.05254,longitude:9.69633}, demo:true },
  { id:"maison-odza", titre:"Maison familiale", categorie:"Maison", operation:"Location", ville:"Yaoundé", quartier:"Odza", detail:"4 chambres · Cour · Garage", prix:"Sur demande", image:"https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=85", description:"Exemple illustratif de maison familiale. Les modalités et la disponibilité sont à confirmer auprès de COFIS.", surface:"À confirmer", pieces:"4 chambres", images:["https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1600&q=85","https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=85","https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85"], localisationApproximative:{latitude:3.7986,longitude:11.52912}, demo:true }
];

export function urlCarteSecteur(quartier: string, ville: string): string {
  return `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${quartier}, ${ville}, Cameroun`)}`;
}


/** URL d'une carte OSM centrée sur le quartier, avec un repère volontairement approximatif. */
export function urlCarteIntegree(bien: BienPublic): string {
  const { latitude, longitude } = bien.localisationApproximative;
  const bbox = [longitude - 0.025, latitude - 0.018, longitude + 0.025, latitude + 0.018].join(",");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude},${longitude}`;
}
