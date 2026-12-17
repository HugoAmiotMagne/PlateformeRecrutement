"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Role } from "@plateforme/shared";
import { useSession, type Session } from "@/lib/session";
import { LIBELLES_ROLE } from "@/lib/format";
import { Alerte, Chargement } from "./ui";

/**
 * Affiche children seulement si l'utilisateur est connecté (et a le bon rôle).
 * Sinon : redirection vers /connexion. La vraie sécurité reste dans le back.
 */
export function Protege({ role, children }: { role?: Role; children: (session: Session) => ReactNode }) {
  const session = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session === null) router.replace("/connexion");
  }, [session, router]);

  if (!session) return <Chargement />;
  if (role && session.utilisateur.role !== role) {
    return <Alerte>Cette page est réservée aux comptes « {LIBELLES_ROLE[role]} ».</Alerte>;
  }
  return children(session);
}
