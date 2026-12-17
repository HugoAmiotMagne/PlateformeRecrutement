import { Transform } from "class-transformer";
import { IsBoolean, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from "class-validator";
import {
  MODES_TRAVAIL,
  TYPES_CONTRAT,
  type CreerOffreDto,
  type FiltresOffresDto,
  type ModeTravail,
  type ModifierOffreDto,
  type TypeContrat,
} from "@plateforme/shared";

const MESSAGE_CONTRAT = `Le type de contrat doit être : ${TYPES_CONTRAT.join(", ")}`;
const MESSAGE_MODE = `Le mode de travail doit être : ${MODES_TRAVAIL.join(", ")}`;

/** POST /api/offres */
export class CreerOffreValidator implements CreerOffreDto {
  @IsString()
  @IsNotEmpty({ message: "Le titre est obligatoire" })
  @MaxLength(150)
  titre!: string;

  @IsString()
  @IsNotEmpty({ message: "La description est obligatoire" })
  description!: string;

  @IsString()
  @IsNotEmpty({ message: "La ville est obligatoire" })
  @MaxLength(100)
  ville!: string;

  @IsIn(TYPES_CONTRAT, { message: MESSAGE_CONTRAT })
  typeContrat!: TypeContrat;

  @IsIn(MODES_TRAVAIL, { message: MESSAGE_MODE })
  modeTravail!: ModeTravail;

  @IsOptional()
  @IsInt({ message: "Le salaire minimum doit être un nombre entier" })
  @Min(0)
  salaireMin?: number;

  @IsOptional()
  @IsInt({ message: "Le salaire maximum doit être un nombre entier" })
  @Min(0)
  salaireMax?: number;

  @IsInt({ message: "L'entreprise est obligatoire" })
  @Min(1)
  entrepriseId!: number;
}

/** PATCH /api/offres/:id */
export class ModifierOffreValidator implements ModifierOffreDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: "Le titre ne peut pas être vide" })
  @MaxLength(150)
  titre?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: "La description ne peut pas être vide" })
  description?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: "La ville ne peut pas être vide" })
  @MaxLength(100)
  ville?: string;

  @IsOptional()
  @IsIn(TYPES_CONTRAT, { message: MESSAGE_CONTRAT })
  typeContrat?: TypeContrat;

  @IsOptional()
  @IsIn(MODES_TRAVAIL, { message: MESSAGE_MODE })
  modeTravail?: ModeTravail;

  @IsOptional()
  @IsInt({ message: "Le salaire minimum doit être un nombre entier" })
  @Min(0)
  salaireMin?: number;

  @IsOptional()
  @IsInt({ message: "Le salaire maximum doit être un nombre entier" })
  @Min(0)
  salaireMax?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  entrepriseId?: number;

  @IsOptional()
  @IsBoolean()
  estActive?: boolean;
}

/** GET /api/offres?ville=Paris&typeContrat=CDI&page=2 : tout arrive en texte dans l'URL. */
export class FiltresOffresValidator implements FiltresOffresDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  recherche?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  ville?: string;

  @IsOptional()
  @IsIn(TYPES_CONTRAT, { message: MESSAGE_CONTRAT })
  typeContrat?: TypeContrat;

  @IsOptional()
  @IsIn(MODES_TRAVAIL, { message: MESSAGE_MODE })
  modeTravail?: ModeTravail;

  @IsOptional()
  @Transform(({ value }) => Number(value)) // "2" -> 2
  @IsInt({ message: "La page doit être un nombre entier" })
  @Min(1)
  page?: number;
}
