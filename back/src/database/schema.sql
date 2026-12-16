-- Tables de la plateforme. Doit rester synchronisé avec src/entities/.
-- Exécuté automatiquement par le conteneur Postgres au PREMIER démarrage
-- (quand le volume db_data est vide).

CREATE TABLE utilisateurs (
  id                SERIAL PRIMARY KEY,
  email             TEXT NOT NULL UNIQUE,
  mot_de_passe_hash TEXT NOT NULL,
  nom               TEXT NOT NULL,
  prenom            TEXT NOT NULL,
  role              TEXT NOT NULL CHECK (role IN ('candidat', 'recruteur', 'admin')),
  telephone         TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE entreprises (
  id          SERIAL PRIMARY KEY,
  nom         TEXT NOT NULL,
  description TEXT,
  site_web    TEXT,
  ville       TEXT NOT NULL,
  logo_url    TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE offres (
  id            SERIAL PRIMARY KEY,
  titre         TEXT NOT NULL,
  description   TEXT NOT NULL,
  ville         TEXT NOT NULL,
  type_contrat  TEXT NOT NULL CHECK (type_contrat IN ('CDI', 'CDD', 'Stage', 'Alternance', 'Freelance')),
  mode_travail  TEXT NOT NULL CHECK (mode_travail IN ('presentiel', 'hybride', 'teletravail')),
  salaire_min   INTEGER,
  salaire_max   INTEGER,
  est_active    BOOLEAN NOT NULL DEFAULT true,
  entreprise_id INTEGER NOT NULL REFERENCES entreprises(id) ON DELETE CASCADE,
  recruteur_id  INTEGER NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (salaire_min IS NULL OR salaire_max IS NULL OR salaire_min <= salaire_max)
);

CREATE TABLE candidatures (
  id                SERIAL PRIMARY KEY,
  offre_id          INTEGER NOT NULL REFERENCES offres(id) ON DELETE CASCADE,
  candidat_id       INTEGER NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
  cv_url            TEXT NOT NULL,
  lettre_motivation TEXT,
  statut            TEXT NOT NULL DEFAULT 'envoyee'
                    CHECK (statut IN ('envoyee', 'vue', 'entretien', 'refusee', 'acceptee')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (offre_id, candidat_id) -- un candidat ne postule qu'une fois à la même offre
);
