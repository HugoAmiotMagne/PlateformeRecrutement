import Form from "next/form";
import { DernieresOffres } from "./dernieres-offres";

export default function Accueil() {
  return (
    <div className="flex flex-col gap-14">
      <section className="rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-800 px-6 py-16 text-center text-white sm:px-12">
        <h1 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Trouvez le poste qui vous correspond
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-indigo-100">
          Des offres en CDI, CDD, stage, alternance ou freelance, partout en France.
        </p>

        {/* next/form : la recherche devient /offres?recherche=...&ville=... */}
        <Form action="/offres" className="mx-auto mt-8 flex max-w-2xl flex-col gap-2 rounded-xl bg-white p-2 sm:flex-row">
          <input
            name="recherche"
            placeholder="Métier, mot-clé…"
            aria-label="Métier ou mot-clé"
            className="flex-1 rounded-lg px-3 py-2 text-sm text-slate-900 outline-none"
          />
          <input
            name="ville"
            placeholder="Ville"
            aria-label="Ville"
            className="rounded-lg px-3 py-2 text-sm text-slate-900 outline-none sm:w-40 sm:border-l sm:border-slate-200"
          />
          <button className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            Rechercher
          </button>
        </Form>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Dernières offres</h2>
        <DernieresOffres />
      </section>
    </div>
  );
}
