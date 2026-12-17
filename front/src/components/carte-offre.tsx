import Link from "next/link";
import type { OffrePresenter } from "@plateforme/shared";
import { LIBELLES_MODE, formaterDate, formaterSalaire } from "@/lib/format";
import { Badge } from "./ui";

export function Logo({ nom, url, taille = "size-12" }: { nom: string; url?: string; taille?: string }) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element -- logos sur des domaines inconnus
    return <img src={url} alt="" className={`${taille} shrink-0 rounded-lg border border-slate-200 object-cover`} />;
  }
  return (
    <div className={`${taille} grid shrink-0 place-items-center rounded-lg bg-indigo-50 font-semibold text-indigo-700`}>
      {nom.charAt(0).toUpperCase()}
    </div>
  );
}

export function InfosOffre({ offre }: { offre: OffrePresenter }) {
  const salaire = formaterSalaire(offre.salaireMin, offre.salaireMax);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge className="bg-indigo-50 text-indigo-700">{offre.typeContrat}</Badge>
      <Badge>{LIBELLES_MODE[offre.modeTravail]}</Badge>
      <Badge>{offre.ville}</Badge>
      {salaire && <Badge className="bg-emerald-50 text-emerald-700">{salaire}</Badge>}
    </div>
  );
}

export function CarteOffre({ offre }: { offre: OffrePresenter }) {
  return (
    <Link
      href={`/offres/${offre.id}`}
      className="group flex gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
    >
      <Logo nom={offre.entreprise.nom} url={offre.entreprise.logoUrl} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-semibold text-slate-900 group-hover:text-indigo-700">{offre.titre}</h3>
          <span className="text-xs text-slate-400">{formaterDate(offre.createdAt)}</span>
        </div>
        <p className="mb-3 text-sm text-slate-500">{offre.entreprise.nom}</p>
        <InfosOffre offre={offre} />
      </div>
    </Link>
  );
}
