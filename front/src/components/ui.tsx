/**
 * Composants d'interface de base (boutons, champs, cartes, alertes), stylés avec Tailwind.
 * @packageDocumentation
 */
import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";

const styleChamp =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 aria-invalid:border-rose-500";

const styleBouton = {
  primaire: "bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-indigo-300",
  secondaire: "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:text-slate-400",
  danger: "border border-rose-200 bg-white text-rose-700 hover:bg-rose-50",
};

type Variante = keyof typeof styleBouton;

function classeBouton(variante: Variante, className = "") {
  return `inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed ${styleBouton[variante]} ${className}`;
}

/** Bouton avec trois variantes : `primaire`, `secondaire`, `danger`. */
export function Bouton({ variante = "primaire", className, ...props }: ComponentProps<"button"> & { variante?: Variante }) {
  return <button className={classeBouton(variante, className)} {...props} />;
}

/** Lien Next.js qui a l'apparence d'un {@link Bouton}. */
export function LienBouton({
  variante = "primaire",
  className,
  ...props
}: ComponentProps<typeof Link> & { variante?: Variante }) {
  return <Link className={classeBouton(variante, className)} {...props} />;
}

type ChampBase = { label: string; name: string; erreurs?: string[]; aide?: string };

function Enveloppe({ label, name, erreurs, aide, children }: ChampBase & { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {aide && !erreurs?.length && <p className="text-xs text-slate-500">{aide}</p>}
      {erreurs?.map((e) => (
        <p key={e} className="text-xs text-rose-600">
          {e}
        </p>
      ))}
    </div>
  );
}

/**
 * Champ de saisie avec un label, un texte d'aide et les erreurs de l'API en dessous.
 * @param props.erreurs - Messages renvoyés par l'API pour ce champ (`ErreurApi.erreurs[name]`)
 */
export function Champ({ label, name, erreurs, aide, ...props }: ChampBase & ComponentProps<"input">) {
  return (
    <Enveloppe label={label} name={name} erreurs={erreurs} aide={aide}>
      <input id={name} name={name} aria-invalid={!!erreurs?.length} className={styleChamp} {...props} />
    </Enveloppe>
  );
}

/** Comme {@link Champ}, pour un texte long (textarea). */
export function ChampTexte({ label, name, erreurs, aide, ...props }: ChampBase & ComponentProps<"textarea">) {
  return (
    <Enveloppe label={label} name={name} erreurs={erreurs} aide={aide}>
      <textarea id={name} name={name} aria-invalid={!!erreurs?.length} className={`${styleChamp} min-h-32`} {...props} />
    </Enveloppe>
  );
}

/**
 * Comme {@link Champ}, pour une liste déroulante.
 * @param props.options - Choix proposés
 * @param props.vide - Libellé d'une première option vide (ex : "Tous")
 */
export function ChampChoix({
  label,
  name,
  erreurs,
  aide,
  options,
  vide,
  ...props
}: ChampBase & ComponentProps<"select"> & { options: { valeur: string; libelle: string }[]; vide?: string }) {
  return (
    <Enveloppe label={label} name={name} erreurs={erreurs} aide={aide}>
      <select id={name} name={name} aria-invalid={!!erreurs?.length} className={styleChamp} {...props}>
        {vide !== undefined && <option value="">{vide}</option>}
        {options.map((o) => (
          <option key={o.valeur} value={o.valeur}>
            {o.libelle}
          </option>
        ))}
      </select>
    </Enveloppe>
  );
}

export function Carte({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`rounded-xl border border-slate-200 bg-white p-6 shadow-sm ${className}`} {...props} />;
}

export function Badge({ className = "bg-slate-100 text-slate-700", children }: { className?: string; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>{children}</span>;
}

/** Message d'erreur, de succès ou d'information. */
export function Alerte({ type = "erreur", children }: { type?: "erreur" | "succes" | "info"; children: ReactNode }) {
  const styles = {
    erreur: "border-rose-200 bg-rose-50 text-rose-800",
    succes: "border-emerald-200 bg-emerald-50 text-emerald-800",
    info: "border-slate-200 bg-slate-50 text-slate-700",
  };
  return (
    <div role={type === "erreur" ? "alert" : "status"} className={`rounded-lg border px-4 py-3 text-sm ${styles[type]}`}>
      {children}
    </div>
  );
}

/** Indicateur de chargement. */
export function Chargement({ texte = "Chargement…" }: { texte?: string }) {
  return (
    <div className="flex items-center gap-3 py-10 text-sm text-slate-500" role="status">
      <span className="size-4 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
      {texte}
    </div>
  );
}

/** Titre de page, avec un sous-titre et des actions facultatifs. */
export function EnTetePage({ titre, sousTitre, actions }: { titre: string; sousTitre?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{titre}</h1>
        {sousTitre && <p className="mt-1 text-sm text-slate-500">{sousTitre}</p>}
      </div>
      {actions}
    </div>
  );
}
