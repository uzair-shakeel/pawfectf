"use client";

import { Suspense } from "react";
import CatalogView from "../../../components/design/CatalogView";

export default function PetsPage() {
  return (
    <Suspense fallback={null}>
      <CatalogView />
    </Suspense>
  );
}
