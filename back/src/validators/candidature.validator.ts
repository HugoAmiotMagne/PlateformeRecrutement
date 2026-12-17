import { IsIn, IsOptional, IsString, IsUrl, MaxLength } from "class-validator";
import {
  STATUTS_CANDIDATURE,
  type CreerCandidatureDto,
  type ModifierStatutCandidatureDto,
  type StatutCandidature,
} from "@plateforme/shared";

/** POST /api/offres/:id/candidatures */
export class CreerCandidatureValidator implements CreerCandidatureDto {
  @IsUrl({}, { message: "Le CV doit être une URL valide" })
  cvUrl!: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  lettreMotivation?: string;
}

/** PATCH /api/candidatures/:id/statut */
export class ModifierStatutCandidatureValidator implements ModifierStatutCandidatureDto {
  @IsIn(STATUTS_CANDIDATURE, { message: `Le statut doit être : ${STATUTS_CANDIDATURE.join(", ")}` })
  statut!: StatutCandidature;
}
