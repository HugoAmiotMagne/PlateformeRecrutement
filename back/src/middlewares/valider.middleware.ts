import type { NextFunction, Request, Response } from "express";
import { plainToInstance, type ClassConstructor } from "class-transformer";
import { validate, type ValidationError } from "class-validator";
import type { ErreurPresenter } from "@plateforme/shared";

type Source = "body" | "query";

/** Transforme les erreurs de class-validator en { champ: [messages] }. */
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
 * Valide req.body (ou req.query) avec une classe class-validator.
 * Si c'est bon, remplace les données par l'objet validé, sinon répond 400.
 *
 *   router.post("/", valider(CreerOffreValidator), creerOffre);
 *   router.get("/", valider(FiltresOffresValidator, "query"), listerOffres);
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
