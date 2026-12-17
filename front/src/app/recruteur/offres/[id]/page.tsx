import { Suspense } from "react";
import { Chargement } from "@/components/ui";
import { GererOffre } from "./gerer-offre";

export default function PageGererOffre() {
  return (
    <Suspense fallback={<Chargement />}>
      <GererOffre />
    </Suspense>
  );
}
