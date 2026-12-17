"use client";

import Link from "next/link";
import useSWR from "swr";
import type { CandidaturePresenter } from "@plateforme/shared";
import { chemins, lire } from "@/lib/api";
import { COULEURS_STATUT, LIBELLES_STATUT, formaterDate } from "@/lib/format";
import { Logo } from "@/components/carte-offre";
import { Protege } from "@/components/protege";
import { Alerte, Badge, Chargement, EnTetePage, LienBouton } from "@/components/ui";

export default function MesCandidatures() {
  return (
    <>
      <EnTetePage titre="Mes candidatures" sousTitre="Suivez l'avancement de vos candidatures." />
      <Protege role="candidat">{() => <Liste />}</Protege>
    </>
  );
}

function Liste() {
  const { data, error, isLoading } = useSWR(chemins.mesCandidatures, lire<CandidaturePresenter[]>);

  if (isLoading) return <Chargement />;
  if (error) return <Alerte>{error.message}</Alerte>;
  if (!data?.length) {
    return (
      <div className="flex flex-col items-start gap-4">
        <Alerte type="info">Vous n&apos;avez encore postulé à aucune offre.</Alerte>
        <LienBouton href="/offres">Parcourir les offres</LienBouton>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {data.map((c) => (
        <li key={c.id} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <Logo nom={c.offre.entreprise.nom} url={c.offre.entreprise.logoUrl} />
          <div className="min-w-0 flex-1">
            <Link href={`/offres/${c.offre.id}`} className="font-semibold text-slate-900 hover:text-indigo-700">
              {c.offre.titre}
            </Link>
            <p className="text-sm text-slate-500">
              {c.offre.entreprise.nom} · envoyée le {formaterDate(c.createdAt)}
            </p>
          </div>
          <Badge className={COULEURS_STATUT[c.statut]}>{LIBELLES_STATUT[c.statut]}</Badge>
        </li>
      ))}
    </ul>
  );
}
