"use client";

import { useState, type FormEvent } from "react";
import useSWR from "swr";
import {
  MODES_TRAVAIL,
  TYPES_CONTRAT,
  type CreerOffreDto,
  type EntreprisePresenter,
  type ModeTravail,
  type OffrePresenter,
  type TypeContrat,
} from "@plateforme/shared";
import { api, chemins, ErreurApi, lire } from "@/lib/api";
import { LIBELLES_MODE } from "@/lib/format";
import { Alerte, Bouton, Carte, Champ, ChampChoix, ChampTexte } from "./ui";

/**
 * @param valeur - Valeur d'un champ du formulaire
 * @returns Le nombre, ou `undefined` si le champ est vide (il n'est alors pas envoyé)
 */
function nombre(valeur: FormDataEntryValue | null): number | undefined {
  const texte = String(valeur ?? "").trim();
  return texte === "" ? undefined : Number(texte);
}

function texte(valeur: FormDataEntryValue | null): string {
  return String(valeur ?? "").trim();
}

/**
 * Formulaire commun à la création (POST) et à la modification (PATCH) d'une offre.
 * Il permet aussi de créer une entreprise sans quitter la page.
 *
 * @param props.initiale - Offre à modifier (absente pour une création)
 * @param props.libelle - Texte du bouton d'envoi
 * @param props.enregistrer - Appel à l'API ; une {@link ErreurApi} levée s'affiche sous les champs
 */
export function FormulaireOffre({
  initiale,
  libelle,
  enregistrer,
}: {
  initiale?: OffrePresenter;
  libelle: string;
  enregistrer: (dto: CreerOffreDto) => Promise<void>;
}) {
  const entreprises = useSWR(chemins.entreprises, lire<EntreprisePresenter[]>);
  const [entrepriseId, setEntrepriseId] = useState(initiale ? String(initiale.entreprise.id) : "");
  const [creerEntreprise, setCreerEntreprise] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<ErreurApi | null>(null);
  const [succes, setSucces] = useState(false);

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const salaireMin = nombre(f.get("salaireMin"));
    const salaireMax = nombre(f.get("salaireMax"));
    const dto: CreerOffreDto = {
      titre: texte(f.get("titre")),
      description: texte(f.get("description")),
      ville: texte(f.get("ville")),
      typeContrat: f.get("typeContrat") as TypeContrat,
      modeTravail: f.get("modeTravail") as ModeTravail,
      entrepriseId: Number(entrepriseId),
      ...(salaireMin !== undefined && { salaireMin }),
      ...(salaireMax !== undefined && { salaireMax }),
    };

    if (salaireMin !== undefined && salaireMax !== undefined && salaireMin > salaireMax) {
      setErreur(new ErreurApi("Vérifiez les champs en rouge.", 400, { salaireMax: ["Le maximum doit être supérieur au minimum"] }));
      return;
    }

    setEnvoi(true);
    setErreur(null);
    setSucces(false);
    try {
      await enregistrer(dto);
      setSucces(true);
    } catch (err) {
      setErreur(err instanceof ErreurApi ? err : new ErreurApi("Erreur inattendue", 0));
    } finally {
      setEnvoi(false);
    }
  }

  const e = erreur?.erreurs;

  return (
    <div className="flex flex-col gap-4">
      {creerEntreprise && (
        <NouvelleEntreprise
          annuler={() => setCreerEntreprise(false)}
          creee={async (entreprise) => {
            await entreprises.mutate(); // recharge la liste
            setEntrepriseId(String(entreprise.id));
            setCreerEntreprise(false);
          }}
        />
      )}

      <Carte>
        <form onSubmit={envoyer} className="flex flex-col gap-5">
          {erreur && <Alerte>{erreur.message}</Alerte>}
          {succes && initiale && <Alerte type="succes">Modifications enregistrées.</Alerte>}

          <div className="flex items-end gap-2">
            <div className="flex-1">
              <ChampChoix
                label="Entreprise"
                name="entrepriseId"
                required
                value={entrepriseId}
                onChange={(ev) => setEntrepriseId(ev.target.value)}
                vide={entreprises.isLoading ? "Chargement…" : "Choisir une entreprise"}
                options={(entreprises.data ?? []).map((en) => ({ valeur: String(en.id), libelle: `${en.nom} (${en.ville})` }))}
                erreurs={e?.entrepriseId}
              />
            </div>
            <Bouton type="button" variante="secondaire" onClick={() => setCreerEntreprise(true)}>
              + Nouvelle
            </Bouton>
          </div>
          {entreprises.error && <Alerte>{entreprises.error.message}</Alerte>}

          <Champ label="Intitulé du poste" name="titre" required maxLength={150} defaultValue={initiale?.titre} erreurs={e?.titre} />
          <ChampTexte
            label="Description"
            name="description"
            required
            rows={8}
            defaultValue={initiale?.description}
            aide="Missions, profil recherché, avantages…"
            erreurs={e?.description}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Champ label="Ville" name="ville" required maxLength={100} defaultValue={initiale?.ville} erreurs={e?.ville} />
            <ChampChoix
              label="Type de contrat"
              name="typeContrat"
              required
              defaultValue={initiale?.typeContrat ?? ""}
              vide="Choisir"
              options={TYPES_CONTRAT.map((t) => ({ valeur: t, libelle: t }))}
              erreurs={e?.typeContrat}
            />
            <ChampChoix
              label="Mode de travail"
              name="modeTravail"
              required
              defaultValue={initiale?.modeTravail ?? ""}
              vide="Choisir"
              options={MODES_TRAVAIL.map((m) => ({ valeur: m, libelle: LIBELLES_MODE[m] }))}
              erreurs={e?.modeTravail}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Champ
              label="Salaire minimum (€ / an)"
              name="salaireMin"
              type="number"
              min={0}
              step={1}
              defaultValue={initiale?.salaireMin}
              erreurs={e?.salaireMin}
            />
            <Champ
              label="Salaire maximum (€ / an)"
              name="salaireMax"
              type="number"
              min={0}
              step={1}
              defaultValue={initiale?.salaireMax}
              erreurs={e?.salaireMax}
            />
          </div>

          <Bouton type="submit" disabled={envoi} className="self-start">
            {envoi ? "Enregistrement…" : libelle}
          </Bouton>
        </form>
      </Carte>
    </div>
  );
}

function NouvelleEntreprise({ annuler, creee }: { annuler: () => void; creee: (e: EntreprisePresenter) => Promise<void> }) {
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<ErreurApi | null>(null);

  async function envoyer(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    const facultatifs = {
      description: texte(f.get("description")),
      siteWeb: texte(f.get("siteWeb")),
      logoUrl: texte(f.get("logoUrl")),
    };
    setEnvoi(true);
    setErreur(null);
    try {
      const entreprise = await api.creerEntreprise({
        nom: texte(f.get("nom")),
        ville: texte(f.get("ville")),
        // on n'envoie que les champs remplis
        ...Object.fromEntries(Object.entries(facultatifs).filter(([, v]) => v !== "")),
      });
      await creee(entreprise);
    } catch (err) {
      setErreur(err instanceof ErreurApi ? err : new ErreurApi("Erreur inattendue", 0));
      setEnvoi(false);
    }
  }

  const e = erreur?.erreurs;

  return (
    <Carte className="border-indigo-200 bg-indigo-50/40">
      <h2 className="mb-4 font-semibold">Nouvelle entreprise</h2>
      <form onSubmit={envoyer} className="flex flex-col gap-4">
        {erreur && <Alerte>{erreur.message}</Alerte>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Champ label="Nom" name="nom" required maxLength={150} erreurs={e?.nom} />
          <Champ label="Ville" name="ville" required maxLength={100} erreurs={e?.ville} />
          <Champ label="Site web (facultatif)" name="siteWeb" type="url" placeholder="https://…" erreurs={e?.siteWeb} />
          <Champ label="Logo (URL, facultatif)" name="logoUrl" type="url" placeholder="https://…" erreurs={e?.logoUrl} />
        </div>
        <ChampTexte label="Description (facultatif)" name="description" rows={3} maxLength={5000} erreurs={e?.description} />
        <div className="flex gap-2">
          <Bouton type="submit" disabled={envoi}>
            {envoi ? "Création…" : "Créer l'entreprise"}
          </Bouton>
          <Bouton type="button" variante="secondaire" onClick={annuler}>
            Annuler
          </Bouton>
        </div>
      </form>
    </Carte>
  );
}
