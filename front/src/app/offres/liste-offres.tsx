"use client";

import Form from "next/form";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import useSWR from "swr";
import {
  MODES_TRAVAIL,
  TYPES_CONTRAT,
  type FiltresOffresDto,
  type ListePresenter,
  type ModeTravail,
  type OffrePresenter,
  type TypeContrat,
} from "@plateforme/shared";
import { chemins, lire } from "@/lib/api";
import { LIBELLES_MODE } from "@/lib/format";
import { CarteOffre } from "@/components/carte-offre";
import { Alerte, Bouton, Champ, ChampChoix, Chargement } from "@/components/ui";

export function ListeOffres() {
  const params = useSearchParams();
  const filtres: FiltresOffresDto = {
    recherche: params.get("recherche") ?? undefined,
    ville: params.get("ville") ?? undefined,
    typeContrat: (params.get("typeContrat") as TypeContrat | null) ?? undefined,
    modeTravail: (params.get("modeTravail") as ModeTravail | null) ?? undefined,
    page: Number(params.get("page")) || 1,
  };

  const { data, error, isLoading } = useSWR(chemins.offres(filtres), lire<ListePresenter<OffrePresenter>>, {
    keepPreviousData: true, // garde l'ancienne liste affichée pendant le changement de page
  });

  const nbPages = data ? Math.max(1, Math.ceil(data.total / data.parPage)) : 1;

  /** Même URL avec une autre page. */
  function lienPage(page: number) {
    const p = new URLSearchParams(params);
    p.set("page", String(page));
    return `/offres?${p}`;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      {/* key : remet les champs à jour si l'URL change (bouton précédent du navigateur) */}
      <Form key={params.toString()} action="/offres" className="flex h-fit flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <Champ label="Mot-clé" name="recherche" defaultValue={filtres.recherche} placeholder="Développeur…" />
        <Champ label="Ville" name="ville" defaultValue={filtres.ville} placeholder="Paris…" />
        <ChampChoix
          label="Type de contrat"
          name="typeContrat"
          defaultValue={filtres.typeContrat ?? ""}
          vide="Tous"
          options={TYPES_CONTRAT.map((t) => ({ valeur: t, libelle: t }))}
        />
        <ChampChoix
          label="Mode de travail"
          name="modeTravail"
          defaultValue={filtres.modeTravail ?? ""}
          vide="Tous"
          options={MODES_TRAVAIL.map((m) => ({ valeur: m, libelle: LIBELLES_MODE[m] }))}
        />
        <Bouton type="submit">Filtrer</Bouton>
        <Link href="/offres" className="text-center text-sm text-slate-500 hover:text-slate-700">
          Réinitialiser
        </Link>
      </Form>

      <div className="flex flex-col gap-3">
        {isLoading && <Chargement />}
        {error && <Alerte>{error.message}</Alerte>}
        {data && (
          <>
            <p className="text-sm text-slate-500">
              {data.total} offre{data.total > 1 ? "s" : ""}
            </p>
            {data.donnees.length === 0 && <Alerte type="info">Aucune offre ne correspond à votre recherche.</Alerte>}
            {data.donnees.map((offre) => (
              <CarteOffre key={offre.id} offre={offre} />
            ))}

            {nbPages > 1 && (
              <nav className="mt-4 flex items-center justify-center gap-2 text-sm" aria-label="Pagination">
                {data.page > 1 && (
                  <Link href={lienPage(data.page - 1)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-50">
                    ← Précédente
                  </Link>
                )}
                <span className="px-2 text-slate-500">
                  Page {data.page} / {nbPages}
                </span>
                {data.page < nbPages && (
                  <Link href={lienPage(data.page + 1)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-50">
                    Suivante →
                  </Link>
                )}
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}
