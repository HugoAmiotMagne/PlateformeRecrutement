import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsPhoneNumber, IsString, MaxLength, MinLength } from "class-validator";
import type { ConnexionDto, InscriptionDto } from "@plateforme/shared";

const ROLES_INSCRIPTION = ["candidat", "recruteur"] as const;

/** POST /api/auth/inscription */
export class InscriptionValidator implements InscriptionDto {
  @IsEmail({}, { message: "L'email n'est pas valide" })
  email!: string;

  @IsString()
  @MinLength(8, { message: "Le mot de passe doit faire au moins 8 caractères" })
  @MaxLength(72) // limite de bcrypt
  motDePasse!: string;

  @IsString()
  @IsNotEmpty({ message: "Le nom est obligatoire" })
  @MaxLength(100)
  nom!: string;

  @IsString()
  @IsNotEmpty({ message: "Le prénom est obligatoire" })
  @MaxLength(100)
  prenom!: string;

  @IsOptional()
  @IsPhoneNumber("FR", { message: "Le numéro de téléphone n'est pas valide" })
  telephone?: string;

  @IsIn(ROLES_INSCRIPTION, { message: `Le rôle doit être : ${ROLES_INSCRIPTION.join(", ")}` })
  role!: InscriptionDto["role"];
}

/** POST /api/auth/connexion */
export class ConnexionValidator implements ConnexionDto {
  @IsEmail({}, { message: "L'email n'est pas valide" })
  email!: string;

  @IsString()
  @IsNotEmpty({ message: "Le mot de passe est obligatoire" })
  motDePasse!: string;
}
