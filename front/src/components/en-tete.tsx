"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSWRConfig } from "swr";
import { effacerSession, useSession } from "@/lib/session";
import { LIBELLES_ROLE } from "@/lib/format";

const styleLien = "rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900";

export function EnTete() {
  const session = useSession();
  const router = useRouter();
  const { mutate } = useSWRConfig();

  function deconnexion() {
    effacerSession();
    mutate(() => true, undefined, { revalidate: false }); // vide le cache des données de l'utilisateur
    router.push("/");
  }

  const role = session?.utilisateur.role;

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
          <span className="grid size-8 place-items-center rounded-lg bg-indigo-600 text-sm text-white">R</span>
          Recrutement
        </Link>

        <nav className="flex items-center gap-1">
          <Link href="/offres" className={styleLien}>
            Offres
          </Link>
          {role === "candidat" && (
            <Link href="/mes-candidatures" className={styleLien}>
              Mes candidatures
            </Link>
          )}
          {role === "recruteur" && (
            <Link href="/recruteur" className={styleLien}>
              Espace recruteur
            </Link>
          )}

          {/* undefined = session pas encore lue : on n'affiche rien pour éviter un clignotement */}
          {session === null && (
            <>
              <Link href="/connexion" className={styleLien}>
                Connexion
              </Link>
              <Link
                href="/inscription"
                className="ml-1 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Inscription
              </Link>
            </>
          )}
          {session && (
            <div className="ml-2 flex items-center gap-3 border-l border-slate-200 pl-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-medium text-slate-900">
                  {session.utilisateur.prenom} {session.utilisateur.nom}
                </p>
                <p className="text-xs text-slate-500">{LIBELLES_ROLE[session.utilisateur.role]}</p>
              </div>
              <button onClick={deconnexion} className={styleLien}>
                Déconnexion
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
