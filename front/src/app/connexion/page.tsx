"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, ErreurApi } from "@/lib/api";
import { enregistrerSession } from "@/lib/session";
import { Alerte, Bouton, Carte, Champ } from "@/components/ui";

export default function Connexion() {
  const router = useRouter();
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<ErreurApi | null>(null);

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setEnvoi(true);
    setErreur(null);
    try {
      const session = await api.connexion({
        email: String(f.get("email")),
        motDePasse: String(f.get("motDePasse")),
      });
      enregistrerSession(session);
      router.push(session.utilisateur.role === "recruteur" ? "/recruteur" : "/offres");
    } catch (err) {
      setErreur(err instanceof ErreurApi ? err : new ErreurApi("Erreur inattendue", 0));
      setEnvoi(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-6 text-center text-2xl font-semibold tracking-tight">Connexion</h1>
      <Carte>
        <form onSubmit={envoyer} className="flex flex-col gap-4">
          {erreur && <Alerte>{erreur.message}</Alerte>}
          <Champ label="Email" name="email" type="email" autoComplete="email" required erreurs={erreur?.erreurs.email} />
          <Champ
            label="Mot de passe"
            name="motDePasse"
            type="password"
            autoComplete="current-password"
            required
            erreurs={erreur?.erreurs.motDePasse}
          />
          <Bouton type="submit" disabled={envoi}>
            {envoi ? "Connexion…" : "Se connecter"}
          </Bouton>
        </form>
      </Carte>
      <p className="mt-4 text-center text-sm text-slate-500">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className="font-medium text-indigo-600 hover:underline">
          Inscrivez-vous
        </Link>
      </p>
    </div>
  );
}
