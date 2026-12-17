import { Suspense } from "react";
import { Chargement } from "@/components/ui";
import { DetailOffre } from "./detail-offre";

export default function PageOffre() {
  return (
    <Suspense fallback={<Chargement />}>
      <DetailOffre />
    </Suspense>
  );
}
