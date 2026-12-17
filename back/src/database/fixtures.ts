import bcrypt from "bcryptjs";
import type { CreerEntrepriseDto, CreerOffreDto, InscriptionDto, StatutCandidature } from "@plateforme/shared";
import { creerCandidature, modifierStatutCandidature } from "../models/candidature.model.js";
import { creerEntreprise } from "../models/entreprise.model.js";
import { creerOffre } from "../models/offre.model.js";
import { creerUtilisateur } from "../models/utilisateur.model.js";
import { pool } from "./db.js";

// Données de démo. Lancer avec : npm run fixtures (vide la base puis la remplit).
// Tous les comptes ont le mot de passe : motdepasse

const MOT_DE_PASSE = "motdepasse";

const ENTREPRISES = [
  {
    nom: "TechNova",
    ville: "Paris",
    description: "Éditeur de logiciels SaaS pour les PME.",
    siteWeb: "https://technova.example.com",
  },
  {
    nom: "GreenLogistic",
    ville: "Lyon",
    description: "Transport et logistique décarbonés.",
  },
] satisfies CreerEntrepriseDto[];

const RECRUTEURS = [
  { email: "alice.martin@technova.fr", nom: "Martin", prenom: "Alice", role: "recruteur" },
  { email: "karim.benali@greenlogistic.fr", nom: "Benali", prenom: "Karim", role: "recruteur" },
] satisfies Omit<InscriptionDto, "motDePasse">[];

const CANDIDATS = [
  { email: "lucas.petit@mail.fr", nom: "Petit", prenom: "Lucas", role: "candidat", telephone: "0612345678" },
  { email: "emma.durand@mail.fr", nom: "Durand", prenom: "Emma", role: "candidat" },
] satisfies Omit<InscriptionDto, "motDePasse">[];

/** Offres sans entreprise : chaque recruteur publie pour l'entreprise de même index. */
type OffreFixture = Omit<CreerOffreDto, "entrepriseId">;

const OFFRES: [OffreFixture[], OffreFixture[]] = [
  [
    {
      titre: "Développeur TypeScript Full-Stack",
      description: "Vous rejoignez l'équipe produit pour développer notre application (Next.js, Express, PostgreSQL).\n\nProfil : 2 ans d'expérience, à l'aise avec TypeScript.",
      ville: "Paris",
      typeContrat: "CDI",
      modeTravail: "hybride",
      salaireMin: 42000,
      salaireMax: 52000,
    },
    {
      titre: "Stage Développeur Front-End",
      description: "Stage de 6 mois pour participer à la refonte de notre interface en React.",
      ville: "Paris",
      typeContrat: "Stage",
      modeTravail: "presentiel",
    },
  ],
  [
    {
      titre: "Alternance Chef de projet logistique",
      description: "Alternance de 2 ans pour piloter nos tournées de livraison et optimiser les flux.",
      ville: "Lyon",
      typeContrat: "Alternance",
      modeTravail: "presentiel",
    },
    {
      titre: "Data Analyst freelance",
      description: "Mission de 3 mois : tableaux de bord sur les émissions de CO2 de notre flotte.",
      ville: "Lyon",
      typeContrat: "Freelance",
      modeTravail: "teletravail",
    },
  ],
];

/** [index du candidat, index de l'offre, statut] */
const CANDIDATURES: [number, number, StatutCandidature][] = [
  [0, 0, "entretien"],
  [0, 2, "envoyee"],
  [1, 0, "vue"],
  [1, 3, "acceptee"],
];

async function inscrire(personne: Omit<InscriptionDto, "motDePasse">, hash: string) {
  return creerUtilisateur({ ...personne, telephone: personne.telephone ?? null, mot_de_passe_hash: hash });
}

async function main() {
  await pool.query("TRUNCATE candidatures, offres, entreprises, utilisateurs RESTART IDENTITY CASCADE");

  const hash = await bcrypt.hash(MOT_DE_PASSE, 10);
  // Insertions une par une : les id suivent l'ordre des tableaux.
  const entreprises = [];
  for (const e of ENTREPRISES) entreprises.push(await creerEntreprise(e));
  const recruteurs = [];
  for (const r of RECRUTEURS) recruteurs.push(await inscrire(r, hash));
  const candidats = [];
  for (const c of CANDIDATS) candidats.push(await inscrire(c, hash));

  const offres = [];
  for (const [i, offresDuRecruteur] of OFFRES.entries()) {
    for (const offre of offresDuRecruteur) {
      offres.push(await creerOffre({ ...offre, entrepriseId: entreprises[i].id }, recruteurs[i].id));
    }
  }

  for (const [iCandidat, iOffre, statut] of CANDIDATURES) {
    const offre = offres[iOffre];
    if (!offre) continue;
    const candidature = await creerCandidature(offre.id, candidats[iCandidat].id, {
      cvUrl: `https://cv.example.com/${candidats[iCandidat].prenom.toLowerCase()}.pdf`,
      lettreMotivation: "Bonjour, votre offre correspond exactement à ce que je recherche.",
    });
    if (candidature && statut !== "envoyee") await modifierStatutCandidature(candidature.id, statut);
  }

  console.log(
    `Fixtures chargées : ${entreprises.length} entreprises, ${recruteurs.length} recruteurs, ` +
      `${candidats.length} candidats, ${offres.length} offres, ${CANDIDATURES.length} candidatures.`,
  );
  console.log(`Comptes (mot de passe « ${MOT_DE_PASSE} ») :`);
  for (const u of [...recruteurs, ...candidats]) console.log(`  ${u.role.padEnd(10)} ${u.email}`);
}

main()
  .catch((erreur: unknown) => {
    console.error("Échec des fixtures :", erreur);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
