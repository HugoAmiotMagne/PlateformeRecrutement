import type { NextFunction, Request, Response } from "express";
import { plainToInstance, type ClassConstructor } from "class-transformer";
import { validate, type ValidationError } from "class-validator";
import type { ErreurPresenter } from "@plateforme/shared";

type Source = "body" | "query";

/**
 * Transforme les erreurs de class-validator en `{ champ: [messages] }`.
 *
 * @param erreurs - Erreurs renvoyées par `validate()`.
 * @param parent - Chemin du champ parent (utilisé par la récursion).
 * @returns Les messages d'erreur, rangés par champ.
 * @remarks Fonction pure. Les champs imbriqués sont notés avec un point, ex : `adresse.ville`.
 */
function formaterErreurs(erreurs: ValidationError[], parent = ""): Record<string, string[]> {
  const resultat: Record<string, string[]> = {};
  for (const erreur of erreurs) {
    const champ = parent ? `${parent}.${erreur.property}` : erreur.property;
    if (erreur.constraints) resultat[champ] = Object.values(erreur.constraints);
    if (erreur.children?.length) Object.assign(resultat, formaterErreurs(erreur.children, champ));
  }
  return resultat;
}

/**
 * Crée un middleware qui valide `req.body` (ou `req.query`) avec une classe class-validator.
 *
 * @typeParam T - Classe de validation, ex : `CreerOffreValidator`.
 * @param classe - Classe décorée avec class-validator.
 * @param source - Partie de la requête à valider (`"body"` par défaut).
 * @returns Le middleware Express.
 * @remarks
 * Si les données sont valides, elles remplacent `req.body` (ou `req.query`) par l'instance validée et convertie.
 * Sinon, il répond 400 sans appeler le controller : un champ inconnu est refusé, pas ignoré.
 *
 * @example
 * ```ts
 * router.post("/offres", valider(CreerOffreValidator), publierOffre);
 * router.get("/offres", valider(FiltresOffresValidator, "query"), listerOffres);
 * ```
 */
export function valider<T extends object>(classe: ClassConstructor<T>, source: Source = "body") {
  return async (req: Request, res: Response<ErreurPresenter>, next: NextFunction): Promise<void> => {
    const donnees: unknown = req[source] ?? {};
    // plainToInstance attend un objet : un tableau ou une valeur simple donnerait une erreur sans nom de champ.
    if (typeof donnees !== "object" || Array.isArray(donnees)) {
      res.status(400).json({ message: "Le corps de la requête doit être un objet JSON" });
      return;
    }

    const instance = plainToInstance(classe, donnees);
    const erreurs = await validate(instance, {
      whitelist: true, // supprime les champs sans décorateur
      forbidNonWhitelisted: true, // ...et refuse la requête s'il y en a
    });

    if (erreurs.length > 0) {
      res.status(400).json({ message: "Données invalides", erreurs: formaterErreurs(erreurs) });
      return;
    }

    if (source === "body") {
      req.body = instance;
    } else {
      // Express 5 : req.query est en lecture seule, on le redéfinit.
      Object.defineProperty(req, "query", { value: instance, writable: true, configurable: true });
    }
    next();
  };
}
