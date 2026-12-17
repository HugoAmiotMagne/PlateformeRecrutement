"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { InscriptionDto } from "@plateforme/shared";
import { api, ErreurApi } from "@/lib/api";
import { enregistrerSession } from "@/lib/session";
import { Alerte, Bouton, Carte, Champ } from "@/components/ui";

const ROLES: { valeur: InscriptionDto["role"]; titre: string; texte: string }[] = [
  { valeur: "candidat", titre: "Je cherche un emploi", texte: "Postulez aux offres et suivez vos candidatures." },
  { valeur: "recruteur", titre: "Je recrute", texte: "Publiez des offres et gérez les candidatures." },
];

export default function Inscription() {
  const router = useRouter();
  const [role, setRole] = useState<InscriptionDto["role"]>("candidat");
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<ErreurApi | null>(null);

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const telephone = String(f.get("telephone") ?? "").trim();
    const dto: InscriptionDto = {
      email: String(f.get("email")),
      motDePasse: String(f.get("motDePasse")),
      nom: String(f.get("nom")).trim(),
      prenom: String(f.get("prenom")).trim(),
      role,
      ...(telephone && { telephone }), // champ facultatif : on ne l'envoie pas s'il est vide
    };

    setEnvoi(true);
    setErreur(null);
    try {
      const session = await api.inscription(dto);
      enregistrerSession(session);
      router.push(session.utilisateur.role === "recruteur" ? "/recruteur" : "/offres");
    } catch (err) {
      setErreur(err instanceof ErreurApi ? err : new ErreurApi("Erreur inattendue", 0));
      setEnvoi(false);
    }
  }

  const e = erreur?.erreurs;

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-6 text-center text-2xl font-semibold tracking-tight">Créer un compte</h1>
      <Carte>
        <form onSubmit={envoyer} className="flex flex-col gap-4">
          {erreur && <Alerte>{erreur.message}</Alerte>}

          <fieldset className="grid gap-3 sm:grid-cols-2">
            <legend className="mb-1.5 text-sm font-medium text-slate-700">Vous êtes</legend>
            {ROLES.map((r) => (
              <label
                key={r.valeur}
                className={`cursor-pointer rounded-lg border p-3 transition ${
                  role === r.valeur ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500/20" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={r.valeur}
                  checked={role === r.valeur}
                  onChange={() => setRole(r.valeur)}
                  className="sr-only"
                />
                <span className="block text-sm font-medium text-slate-900">{r.titre}</span>
                <span className="block text-xs text-slate-500">{r.texte}</span>
              </label>
            ))}
          </fieldset>
          {e?.role?.map((m) => (
            <p key={m} className="text-xs text-rose-600">
              {m}
            </p>
          ))}

          <div className="grid gap-4 sm:grid-cols-2">
            <Champ label="Prénom" name="prenom" autoComplete="given-name" required erreurs={e?.prenom} />
            <Champ label="Nom" name="nom" autoComplete="family-name" required erreurs={e?.nom} />
          </div>
          <Champ label="Email" name="email" type="email" autoComplete="email" required erreurs={e?.email} />
          <Champ
            label="Téléphone (facultatif)"
            name="telephone"
            type="tel"
            autoComplete="tel"
            placeholder="06 12 34 56 78"
            erreurs={e?.telephone}
          />
          <Champ
            label="Mot de passe"
            name="motDePasse"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            aide="8 caractères minimum."
            erreurs={e?.motDePasse}
          />
          <Bouton type="submit" disabled={envoi}>
            {envoi ? "Création…" : "Créer mon compte"}
          </Bouton>
        </form>
      </Carte>
      <p className="mt-4 text-center text-sm text-slate-500">
        Déjà inscrit ?{" "}
        <Link href="/connexion" className="font-medium text-indigo-600 hover:underline">
          Connectez-vous
        </Link>
      </p>
    </div>
  );
}
