"use client";

import useSWR from "swr";
import type { ListePresenter, OffrePresenter } from "@plateforme/shared";
import { chemins, lire } from "@/lib/api";
import { CarteOffre } from "@/components/carte-offre";
import { Alerte, Chargement, LienBouton } from "@/components/ui";

export function DernieresOffres() {
  const { data, error, isLoading } = useSWR(chemins.offres(), lire<ListePresenter<OffrePresenter>>);

  if (isLoading) return <Chargement />;
  if (error) return <Alerte>{error.message}</Alerte>;
  if (!data?.donnees.length) return <Alerte type="info">Aucune offre pour le moment.</Alerte>;

  return (
    <div className="flex flex-col gap-3">
      {data.donnees.slice(0, 5).map((offre) => (
        <CarteOffre key={offre.id} offre={offre} />
      ))}
      <LienBouton href="/offres" variante="secondaire" className="self-center">
        Voir toutes les offres ({data.total})
      </LienBouton>
    </div>
  );
}
