"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { FormulaireOffre } from "@/components/formulaire-offre";
import { Protege } from "@/components/protege";
import { EnTetePage } from "@/components/ui";

export default function NouvelleOffre() {
  const router = useRouter();

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/recruteur" className="text-sm text-slate-500 hover:text-slate-700">
        ← Espace recruteur
      </Link>
      <EnTetePage titre="Publier une offre" />
      <Protege role="recruteur">
        {() => (
          <FormulaireOffre
            libelle="Publier l'offre"
            enregistrer={async (dto) => {
              const offre = await api.creerOffre(dto);
              router.push(`/recruteur/offres/${offre.id}`);
            }}
          />
        )}
      </Protege>
    </div>
  );
}
