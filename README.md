# Plateforme de recrutement

Application web de recrutement : les **recruteurs** publient des offres d'emploi, les **candidats** les consultent, postulent et suivent l'avancement de leurs candidatures.

Le projet est écrit entièrement en **TypeScript** et découpé en trois packages :

| Dossier   | Rôle                                                                 | Technologies                                                 |
| --------- | -------------------------------------------------------------------- | ------------------------------------------------------------ |
| `shared/` | Types partagés entre le back et le front (DTO, presenters, enums)    | TypeScript                                                   |
| `back/`   | API REST                                                             | Express 5, PostgreSQL (`pg`), JWT, bcrypt, class-validator   |
| `front/`  | Interface web                                                        | Next.js 16, React 19, Tailwind CSS 4, SWR                    |

---

## Sommaire

1. [Fonctionnalités](#fonctionnalités)
2. [Démarrage rapide (Docker)](#démarrage-rapide-docker)
3. [Lancer le projet sans Docker](#lancer-le-projet-sans-docker)
4. [Comptes de démonstration](#comptes-de-démonstration)
5. [Variables d'environnement](#variables-denvironnement)
6. [Scripts npm](#scripts-npm)
7. [API REST](#api-rest)
8. [Architecture](#architecture)
9. [Problèmes fréquents](#problèmes-fréquents)

---

## Fonctionnalités

**Visiteur**
- Rechercher des offres par mot-clé, ville, type de contrat et mode de travail (avec pagination).
- Consulter le détail d'une offre.
- Créer un compte candidat ou recruteur, se connecter.

**Candidat**
- Postuler à une offre (lien vers le CV + lettre de motivation facultative). Une seule candidature par offre.
- Suivre ses candidatures et leur statut : *envoyée → vue → entretien → acceptée / refusée*.

**Recruteur**
- Créer une entreprise et publier des offres pour elle.
- Modifier, fermer ou rouvrir ses offres (une offre fermée disparaît de la recherche).
- Consulter les candidatures reçues et changer leur statut.

---

## Démarrage rapide (Docker)

**Prérequis :** [Docker Desktop](https://www.docker.com/products/docker-desktop/) et [Node.js 20+](https://nodejs.org/) (Node sert uniquement à charger les fixtures).

```bash
# 1. Lancer la base, l'API et le front
docker compose up -d --build

# 2. (Facultatif) Remplir la base avec des données de démo
cd shared && npm install && npm run build && cd ..
cd back && npm install && npm run fixtures && cd ..
```

Puis ouvrir **http://localhost:3000**.

| Service    | URL                              |
| ---------- | -------------------------------- |
| Front      | http://localhost:3000            |
| API        | http://localhost:4000/api        |
| Santé API  | http://localhost:4000/api/health |
| PostgreSQL | `localhost:5432` (utilisateur, mot de passe et base : `recrutement`) |

> ⚠️ Les logs Docker affichent `http://<id-du-conteneur>:3000` : cette adresse n'est valable qu'à l'intérieur de Docker. Depuis le navigateur, utilisez **localhost**.

Arrêter les conteneurs : `docker compose down` (ajouter `-v` pour supprimer aussi les données de la base).

---

## Lancer le projet sans Docker

Pratique pour développer : le back et le front se rechargent à chaque modification.

```bash
# 1. Base de données seule (dans Docker)
docker compose up -d db

# 2. Package partagé (à refaire après chaque modification de shared/src)
cd shared
npm install
npm run build        # ou "npm run dev" pour recompiler en continu

# 3. API (terminal 2)
cd back
npm install
npm run fixtures     # facultatif : données de démo
npm run dev          # http://localhost:4000

# 4. Front (terminal 3)
cd front
npm install
npm run dev          # http://localhost:3000
```

Si les conteneurs `back` et `front` de Docker tournent déjà, arrêtez-les d'abord (`docker compose stop back front`) pour libérer les ports 3000 et 4000.

---

## Comptes de démonstration

Créés par `npm run fixtures` (dans `back/`). **Mot de passe commun : `motdepasse`**

| Rôle      | Email                           | Données                                                   |
| --------- | ------------------------------- | --------------------------------------------------------- |
| Recruteur | `alice.martin@technova.fr`      | Entreprise TechNova (Paris), 2 offres : CDI et stage      |
| Recruteur | `karim.benali@greenlogistic.fr` | Entreprise GreenLogistic (Lyon), 2 offres : alternance et freelance |
| Candidat  | `lucas.petit@mail.fr`           | 2 candidatures (entretien, envoyée)                       |
| Candidat  | `emma.durand@mail.fr`           | 2 candidatures (vue, acceptée)                            |

> ⚠️ `npm run fixtures` **vide toute la base** avant de la remplir.

---

## Variables d'environnement

**Back** (`back/`, lues dans `process.env`) :

| Variable       | Défaut                                                        | Rôle                                    |
| -------------- | ------------------------------------------------------------- | --------------------------------------- |
| `PORT`         | `4000`                                                        | Port de l'API                           |
| `DATABASE_URL` | `postgresql://recrutement:recrutement@localhost:5432/recrutement` | Connexion PostgreSQL                |
| `JWT_SECRET`   | `secret-de-developpement-a-changer`                           | Clé de signature des tokens (**à changer en production**) |
| `FRONT_URL`    | `http://localhost:3000`                                       | Origine autorisée par CORS              |

**Front** (`front/.env.local`, voir `front/.env.example`) :

| Variable              | Défaut                  | Rôle            |
| --------------------- | ----------------------- | --------------- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000` | URL de l'API    |

---

## Scripts npm

| Dossier   | Commande             | Effet                                              |
| --------- | -------------------- | -------------------------------------------------- |
| `shared/` | `npm run build`      | Compile les types partagés dans `shared/dist`      |
| `shared/` | `npm run dev`        | Idem, en continu                                   |
| `back/`   | `npm run dev`        | Lance l'API avec rechargement automatique (tsx)    |
| `back/`   | `npm run build`      | Compile l'API dans `back/dist`                     |
| `back/`   | `npm start`          | Lance l'API compilée                               |
| `back/`   | `npm run typecheck`  | Vérifie les types sans compiler                    |
| `back/`   | `npm run fixtures`   | Vide la base et charge les données de démo         |
| `front/`  | `npm run dev`        | Lance le front en développement                    |
| `front/`  | `npm run build`      | Build de production                                |
| `front/`  | `npm run lint`       | ESLint                                             |

---

## API REST

Toutes les routes sont préfixées par `/api`. Les corps sont en JSON.

**Authentification :** les routes protégées attendent l'en-tête `Authorization: Bearer <token>`. Le token est renvoyé par l'inscription et la connexion, et il est valable 7 jours.

| Méthode | Route                          | Accès                   | Corps (DTO)                     | Réponse                          |
| ------- | ------------------------------ | ----------------------- | ------------------------------- | -------------------------------- |
| POST    | `/auth/inscription`            | public                  | `InscriptionDto`                | `AuthPresenter` (201)            |
| POST    | `/auth/connexion`              | public                  | `ConnexionDto`                  | `AuthPresenter`                  |
| GET     | `/offres`                      | public                  | query : `FiltresOffresDto`      | `ListePresenter<OffrePresenter>` |
| GET     | `/offres/:id`                  | public                  | –                               | `OffrePresenter`                 |
| POST    | `/offres`                      | recruteur               | `CreerOffreDto`                 | `OffrePresenter` (201)           |
| PATCH   | `/offres/:id`                  | recruteur propriétaire  | `ModifierOffreDto`              | `OffrePresenter`                 |
| GET     | `/offres/:id/candidatures`     | recruteur propriétaire  | –                               | `CandidaturePresenter[]`         |
| POST    | `/offres/:id/candidatures`     | candidat                | `CreerCandidatureDto`           | `CandidaturePresenter` (201)     |
| PATCH   | `/candidatures/:id/statut`     | recruteur propriétaire  | `ModifierStatutCandidatureDto`  | `CandidaturePresenter`           |
| GET     | `/entreprises`                 | public                  | –                               | `EntreprisePresenter[]`          |
| GET     | `/entreprises/:id`             | public                  | –                               | `EntreprisePresenter`            |
| POST    | `/entreprises`                 | recruteur               | `CreerEntrepriseDto`            | `EntreprisePresenter` (201)      |
| PATCH   | `/entreprises/:id`             | recruteur               | `ModifierEntrepriseDto`         | `EntreprisePresenter`            |
| GET     | `/moi/offres`                  | recruteur               | –                               | `OffrePresenter[]`               |
| GET     | `/moi/candidatures`            | candidat                | –                               | `CandidaturePresenter[]`         |

Les types DTO et presenters sont définis dans [`shared/src`](shared/src).

**Filtres de `GET /offres`** (tous facultatifs) : `recherche` (titre ou description), `ville`, `typeContrat` (`CDI`, `CDD`, `Stage`, `Alternance`, `Freelance`), `modeTravail` (`presentiel`, `hybride`, `teletravail`), `page` (20 offres par page). Seules les offres actives sont renvoyées.

**Exemple :**

```bash
# Connexion
curl -X POST http://localhost:4000/api/auth/connexion \
  -H "Content-Type: application/json" \
  -d '{"email":"lucas.petit@mail.fr","motDePasse":"motdepasse"}'

# Recherche
curl "http://localhost:4000/api/offres?ville=Paris&typeContrat=CDI"

# Route protégée
curl http://localhost:4000/api/moi/candidatures -H "Authorization: Bearer <token>"
```

**Erreurs :** toutes les erreurs ont le même format (`ErreurPresenter`) :

```json
{
  "message": "Données invalides",
  "erreurs": { "email": ["L'email n'est pas valide"] }
}
```

| Code | Cas                                                                     |
| ---- | ----------------------------------------------------------------------- |
| 400  | Données invalides (`erreurs` détaille chaque champ), JSON mal formé, identifiant invalide, salaire min > max |
| 401  | Pas de token, token expiré ou invalide, mauvais identifiants            |
| 403  | Mauvais rôle, ou ressource appartenant à un autre recruteur             |
| 404  | Ressource ou route introuvable                                          |
| 409  | Email déjà utilisé, candidature déjà envoyée pour cette offre           |

---

## Architecture

```
plateforme-recrutement/
├── docker-compose.yml
├── shared/src/
│   ├── enums.ts            # Valeurs autorisées (rôles, contrats, statuts...) + types littéraux
│   ├── dtos/               # Ce que l'API REÇOIT
│   └── presenters/         # Ce que l'API RENVOIE
├── back/src/
│   ├── index.ts            # Point d'entrée Express
│   ├── routes/             # Déclaration des routes et de leurs middlewares
│   ├── middlewares/        # auth (JWT + rôles), valider (class-validator), erreurs
│   ├── validators/         # Classes class-validator qui implémentent les DTO de shared
│   ├── controllers/        # Logique de chaque route (droits, codes HTTP, plainToInstance)
│   ├── models/             # Requêtes SQL
│   ├── entities/           # Types des lignes SQL (snake_case, Date, null)
│   ├── presenters/         # Classes @Expose (entity snake_case -> réponse camelCase)
│   └── database/           # Pool PostgreSQL, schema.sql, fixtures
└── front/src/
    ├── app/                # Pages (App Router de Next.js)
    ├── components/         # Composants réutilisables (UI, formulaire d'offre, en-tête...)
    └── lib/                # Client API, session, formatage
```

**Trajet d'une requête dans le back**, par exemple `POST /api/offres` :

```
route ─▶ authentifier("recruteur") ─▶ valider(CreerOffreValidator) ─▶ controller ─▶ model (SQL) ─▶ plainToInstance(presenter) ─▶ JSON
                    │                         │                          │
                    └── 401 / 403             └── 400 + erreurs par champ └── 404 / 403 / 409 ─▶ gererErreurs
```

**Choix techniques :**
- **Contrat partagé** : le back et le front importent les mêmes types depuis `@plateforme/shared`. Un changement de contrat casse la compilation des deux côtés.
- **Entity ≠ Presenter** : chaque controller appelle `plainToInstance(XxxPresenterClasse, entity, OPTIONS_PRESENTER)`, qui ne recopie que les champs marqués `@Expose`. Le hash du mot de passe ne peut donc jamais sortir de l'API.
- **Validation** : `whitelist` + `forbidNonWhitelisted` refusent tout champ inconnu.
- **SQL paramétré** (`$1, $2...`) partout. Les noms de colonnes des `UPDATE` viennent d'une table de correspondance typée, jamais de l'utilisateur.
- **Front** : la session (token et utilisateur) est stockée dans `localStorage` et lue avec `useSyncExternalStore`. Les données sont chargées avec SWR.

---

## Problèmes fréquents

| Problème | Solution |
| -------- | -------- |
| Le site ne s'ouvre pas | Utilisez http://localhost:3000, pas l'adresse affichée dans les logs Docker. Vérifiez `docker ps`. |
| « Impossible de joindre l'API » | Le back ne tourne pas : `docker compose up -d back` ou `npm run dev` dans `back/`. |
| `Cannot find module '@plateforme/shared'` | Compilez le package partagé : `cd shared && npm install && npm run build`. |
| Port 3000 / 4000 déjà utilisé | Les conteneurs Docker tournent déjà : `docker compose stop back front`. |
| Changement de `schema.sql` non pris en compte | Le schéma n'est exécuté qu'à la création de la base : `docker compose down -v` puis `docker compose up -d`. |
| Modifications du code invisibles dans Docker | Reconstruire les images : `docker compose up -d --build`. |
