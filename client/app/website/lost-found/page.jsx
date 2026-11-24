"use client";

import { Suspense } from "react";
import LostFoundBoard from "../../../components/design/LostFoundBoard";

export default function LostFoundPage() {
  return (
    <Suspense fallback={null}>
      <LostFoundBoard />
    </Suspense>
  );
}
