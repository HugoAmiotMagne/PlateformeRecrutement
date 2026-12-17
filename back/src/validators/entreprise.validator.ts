import { IsNotEmpty, IsOptional, IsString, IsUrl, MaxLength } from "class-validator";
import type { CreerEntrepriseDto, ModifierEntrepriseDto } from "@plateforme/shared";

/** POST /api/entreprises */
export class CreerEntrepriseValidator implements CreerEntrepriseDto {
  @IsString()
  @IsNotEmpty({ message: "Le nom est obligatoire" })
  @MaxLength(150)
  nom!: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsOptional()
  @IsUrl({}, { message: "Le site web doit être une URL valide" })
  siteWeb?: string;

  @IsString()
  @IsNotEmpty({ message: "La ville est obligatoire" })
  @MaxLength(100)
  ville!: string;

  @IsOptional()
  @IsUrl({}, { message: "Le logo doit être une URL valide" })
  logoUrl?: string;
}

/** PATCH /api/entreprises/:id : tous les champs deviennent facultatifs. */
export class ModifierEntrepriseValidator implements ModifierEntrepriseDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: "Le nom ne peut pas être vide" })
  @MaxLength(150)
  nom?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsOptional()
  @IsUrl({}, { message: "Le site web doit être une URL valide" })
  siteWeb?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: "La ville ne peut pas être vide" })
  @MaxLength(100)
  ville?: string;

  @IsOptional()
  @IsUrl({}, { message: "Le logo doit être une URL valide" })
  logoUrl?: string;
}
