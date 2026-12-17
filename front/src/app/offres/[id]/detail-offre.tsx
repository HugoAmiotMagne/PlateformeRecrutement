"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import useSWR from "swr";
import type { OffrePresenter } from "@plateforme/shared";
import { api, chemins, ErreurApi, lire } from "@/lib/api";
import { formaterDate } from "@/lib/format";
import { useSession } from "@/lib/session";
import { InfosOffre, Logo } from "@/components/carte-offre";
import { Alerte, Badge, Bouton, Carte, Champ, ChampTexte, Chargement, LienBouton } from "@/components/ui";

export function DetailOffre() {
  const { id } = useParams<{ id: string }>();
  const { data: offre, error, isLoading } = useSWR(chemins.offre(id), lire<OffrePresenter>);

  if (isLoading) return <Chargement />;
  if (error) return <Alerte>{error.message}</Alerte>;
  if (!offre) return null;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <article className="flex flex-col gap-6">
        <Link href="/offres" className="text-sm text-slate-500 hover:text-slate-700">
          ← Toutes les offres
        </Link>
        <div className="flex items-start gap-4">
          <Logo nom={offre.entreprise.nom} url={offre.entreprise.logoUrl} taille="size-16" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{offre.titre}</h1>
            <p className="text-slate-500">
              {offre.entreprise.nom} · {offre.entreprise.ville}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <InfosOffre offre={offre} />
          {!offre.estActive && <Badge className="bg-rose-100 text-rose-800">Offre fermée</Badge>}
        </div>
        <Carte>
          <h2 className="mb-3 font-semibold">Description du poste</h2>
          {/* whitespace-pre-line : garde les retours à la ligne saisis par le recruteur */}
          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">{offre.description}</p>
        </Carte>
        <p className="text-xs text-slate-400">Publiée le {formaterDate(offre.createdAt)}</p>
      </article>

      <aside className="h-fit lg:sticky lg:top-24">
        <Postuler offre={offre} />
      </aside>
    </div>
  );
}

function Postuler({ offre }: { offre: OffrePresenter }) {
  const session = useSession();
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<ErreurApi | null>(null);
  const [envoyee, setEnvoyee] = useState(false);

  if (session === undefined) return <Carte><Chargement /></Carte>;

  if (session === null) {
    return (
      <Carte className="flex flex-col gap-3 text-center">
        <p className="text-sm text-slate-600">Connectez-vous avec un compte candidat pour postuler.</p>
        <LienBouton href="/connexion">Se connecter</LienBouton>
        <LienBouton href="/inscription" variante="secondaire">
          Créer un compte
        </LienBouton>
      </Carte>
    );
  }

  if (session.utilisateur.role === "recruteur") {
    return session.utilisateur.id === offre.recruteurId ? (
      <Carte className="flex flex-col gap-3">
        <p className="text-sm text-slate-600">C&apos;est une de vos offres.</p>
        <LienBouton href={`/recruteur/offres/${offre.id}`}>Gérer l&apos;offre et les candidatures</LienBouton>
      </Carte>
    ) : (
      <Alerte type="info">Les recruteurs ne peuvent pas postuler.</Alerte>
    );
  }

  if (!offre.estActive) return <Alerte type="info">Cette offre n&apos;accepte plus de candidatures.</Alerte>;

  if (envoyee) {
    return (
      <Alerte type="succes">
        Candidature envoyée !{" "}
        <Link href="/mes-candidatures" className="font-medium underline">
          Suivre mes candidatures
        </Link>
      </Alerte>
    );
  }

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const lettre = String(f.get("lettreMotivation") ?? "").trim();
    setEnvoi(true);
    setErreur(null);
    try {
      await api.postuler(offre.id, {
        cvUrl: String(f.get("cvUrl")).trim(),
        ...(lettre && { lettreMotivation: lettre }),
      });
      setEnvoyee(true);
    } catch (err) {
      setErreur(err instanceof ErreurApi ? err : new ErreurApi("Erreur inattendue", 0));
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <Carte>
      <h2 className="mb-4 font-semibold">Postuler</h2>
      <form onSubmit={envoyer} className="flex flex-col gap-4">
        {erreur && <Alerte>{erreur.message}</Alerte>}
        <Champ
          label="Lien vers votre CV"
          name="cvUrl"
          type="url"
          required
          placeholder="https://…"
          aide="Lien Google Drive, Dropbox, site perso…"
          erreurs={erreur?.erreurs.cvUrl}
        />
        <ChampTexte
          label="Lettre de motivation (facultatif)"
          name="lettreMotivation"
          maxLength={5000}
          erreurs={erreur?.erreurs.lettreMotivation}
        />
        <Bouton type="submit" disabled={envoi}>
          {envoi ? "Envoi…" : "Envoyer ma candidature"}
        </Bouton>
      </form>
    </Carte>
  );
}
