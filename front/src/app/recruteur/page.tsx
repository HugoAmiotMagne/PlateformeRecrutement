"use client";

import Link from "next/link";
import useSWR from "swr";
import type { OffrePresenter } from "@plateforme/shared";
import { chemins, lire } from "@/lib/api";
import { LIBELLES_MODE, formaterDate } from "@/lib/format";
import { Protege } from "@/components/protege";
import { Alerte, Badge, Chargement, EnTetePage, LienBouton } from "@/components/ui";

export default function EspaceRecruteur() {
  return (
    <>
      <EnTetePage
        titre="Espace recruteur"
        sousTitre="Vos offres publiées et leurs candidatures."
        actions={<LienBouton href="/recruteur/offres/nouvelle">+ Publier une offre</LienBouton>}
      />
      <Protege role="recruteur">{() => <MesOffres />}</Protege>
    </>
  );
}

function MesOffres() {
  const { data, error, isLoading } = useSWR(chemins.mesOffres, lire<OffrePresenter[]>);

  if (isLoading) return <Chargement />;
  if (error) return <Alerte>{error.message}</Alerte>;
  if (!data?.length) return <Alerte type="info">Vous n&apos;avez pas encore publié d&apos;offre.</Alerte>;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-3 font-medium">Offre</th>
            <th className="hidden px-5 py-3 font-medium md:table-cell">Contrat</th>
            <th className="hidden px-5 py-3 font-medium md:table-cell">Publiée le</th>
            <th className="px-5 py-3 font-medium">Statut</th>
            <th className="px-5 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.map((o) => (
            <tr key={o.id} className="hover:bg-slate-50">
              <td className="px-5 py-4">
                <p className="font-medium text-slate-900">{o.titre}</p>
                <p className="text-xs text-slate-500">
                  {o.entreprise.nom} · {o.ville}
                </p>
              </td>
              <td className="hidden px-5 py-4 text-slate-600 md:table-cell">
                {o.typeContrat} · {LIBELLES_MODE[o.modeTravail]}
              </td>
              <td className="hidden px-5 py-4 text-slate-600 md:table-cell">{formaterDate(o.createdAt)}</td>
              <td className="px-5 py-4">
                {o.estActive ? (
                  <Badge className="bg-emerald-100 text-emerald-800">Active</Badge>
                ) : (
                  <Badge>Fermée</Badge>
                )}
              </td>
              <td className="px-5 py-4 text-right">
                <Link href={`/recruteur/offres/${o.id}`} className="font-medium text-indigo-600 hover:underline">
                  Gérer →
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
