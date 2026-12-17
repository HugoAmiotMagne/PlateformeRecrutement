"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import useSWR from "swr";
import {
  STATUTS_CANDIDATURE,
  type CandidaturePresenter,
  type OffrePresenter,
  type StatutCandidature,
} from "@plateforme/shared";
import { api, chemins, ErreurApi, lire } from "@/lib/api";
import { COULEURS_STATUT, LIBELLES_STATUT, formaterDate } from "@/lib/format";
import type { Session } from "@/lib/session";
import { FormulaireOffre } from "@/components/formulaire-offre";
import { Protege } from "@/components/protege";
import { Alerte, Badge, Bouton, Carte, Chargement, EnTetePage } from "@/components/ui";

export function GererOffre() {
  const { id } = useParams<{ id: string }>();
  return <Protege role="recruteur">{(session) => <Contenu id={id} session={session} />}</Protege>;
}

function Contenu({ id, session }: { id: string; session: Session }) {
  const { data: offre, error, isLoading, mutate } = useSWR(chemins.offre(id), lire<OffrePresenter>);
  const [onglet, setOnglet] = useState<"candidatures" | "modifier">("candidatures");
  const [erreurStatut, setErreurStatut] = useState<string | null>(null);

  if (isLoading) return <Chargement />;
  if (error) return <Alerte>{error.message}</Alerte>;
  if (!offre) return null;
  if (offre.recruteurId !== session.utilisateur.id) return <Alerte>Cette offre ne vous appartient pas.</Alerte>;

  async function basculerActive() {
    if (!offre) return;
    setErreurStatut(null);
    try {
      await mutate(api.modifierOffre(offre.id, { estActive: !offre.estActive }), { revalidate: false });
    } catch (err) {
      setErreurStatut(err instanceof ErreurApi ? err.message : "Erreur inattendue");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Link href="/recruteur" className="text-sm text-slate-500 hover:text-slate-700">
        ← Espace recruteur
      </Link>
      <EnTetePage
        titre={offre.titre}
        sousTitre={`${offre.entreprise.nom} · ${offre.ville} · publiée le ${formaterDate(offre.createdAt)}`}
        actions={
          <div className="flex items-center gap-2">
            <Link href={`/offres/${offre.id}`} className="text-sm text-slate-500 hover:text-slate-700">
              Voir l&apos;annonce
            </Link>
            <Bouton variante={offre.estActive ? "danger" : "primaire"} onClick={basculerActive}>
              {offre.estActive ? "Fermer l'offre" : "Rouvrir l'offre"}
            </Bouton>
          </div>
        }
      />
      {erreurStatut && <Alerte>{erreurStatut}</Alerte>}

      <div className="flex gap-1 border-b border-slate-200" role="tablist">
        {(["candidatures", "modifier"] as const).map((o) => (
          <button
            key={o}
            role="tab"
            aria-selected={onglet === o}
            onClick={() => setOnglet(o)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition ${
              onglet === o ? "border-indigo-600 text-indigo-700" : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            {o === "candidatures" ? "Candidatures" : "Modifier l'offre"}
          </button>
        ))}
      </div>

      {onglet === "candidatures" ? (
        <Candidatures offreId={offre.id} />
      ) : (
        <FormulaireOffre
          initiale={offre}
          libelle="Enregistrer"
          enregistrer={async (dto) => {
            await mutate(api.modifierOffre(offre.id, dto), { revalidate: false });
          }}
        />
      )}
    </div>
  );
}

function Candidatures({ offreId }: { offreId: number }) {
  const { data, error, isLoading, mutate } = useSWR(chemins.candidaturesOffre(offreId), lire<CandidaturePresenter[]>);
  const [erreur, setErreur] = useState<string | null>(null);

  if (isLoading) return <Chargement />;
  if (error) return <Alerte>{error.message}</Alerte>;
  if (!data?.length) return <Alerte type="info">Aucune candidature pour l&apos;instant.</Alerte>;

  async function changerStatut(candidature: CandidaturePresenter, statut: StatutCandidature) {
    setErreur(null);
    try {
      const modifiee = await api.modifierStatut(candidature.id, { statut });
      await mutate((liste) => liste?.map((c) => (c.id === modifiee.id ? modifiee : c)), { revalidate: false });
    } catch (err) {
      setErreur(err instanceof ErreurApi ? err.message : "Erreur inattendue");
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {erreur && <Alerte>{erreur}</Alerte>}
      <p className="text-sm text-slate-500">
        {data.length} candidature{data.length > 1 ? "s" : ""}
      </p>
      {data.map((c) => (
        <Carte key={c.id} className="flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-semibold text-slate-900">
                {c.candidat.prenom} {c.candidat.nom}
              </p>
              <p className="text-sm text-slate-500">
                <a href={`mailto:${c.candidat.email}`} className="hover:underline">
                  {c.candidat.email}
                </a>{" "}
                · reçue le {formaterDate(c.createdAt)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge className={COULEURS_STATUT[c.statut]}>{LIBELLES_STATUT[c.statut]}</Badge>
              <select
                aria-label={`Statut de la candidature de ${c.candidat.prenom} ${c.candidat.nom}`}
                value={c.statut}
                onChange={(e) => changerStatut(c, e.target.value as StatutCandidature)}
                className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm"
              >
                {STATUTS_CANDIDATURE.map((s) => (
                  <option key={s} value={s}>
                    {LIBELLES_STATUT[s]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <a
            href={c.cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="self-start text-sm font-medium text-indigo-600 hover:underline"
          >
            Ouvrir le CV ↗
          </a>
          {c.lettreMotivation && (
            <details className="text-sm">
              <summary className="cursor-pointer text-slate-600">Lettre de motivation</summary>
              <p className="mt-2 whitespace-pre-line rounded-lg bg-slate-50 p-4 text-slate-700">{c.lettreMotivation}</p>
            </details>
          )}
        </Carte>
      ))}
    </div>
  );
}
