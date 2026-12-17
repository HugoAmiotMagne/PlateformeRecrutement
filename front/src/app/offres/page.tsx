import { Suspense } from "react";
import type { Metadata } from "next";
import { Chargement, EnTetePage } from "@/components/ui";
import { ListeOffres } from "./liste-offres";

export const metadata: Metadata = { title: "Offres d'emploi" };

export default function PageOffres() {
  return (
    <>
      <EnTetePage titre="Offres d'emploi" sousTitre="Filtrez par mot-clé, ville, contrat ou mode de travail." />
      {/* ListeOffres lit l'URL (useSearchParams) : elle doit être dans un Suspense. */}
      <Suspense fallback={<Chargement />}>
        <ListeOffres />
      </Suspense>
    </>
  );
}
