"use client";

import { Suspense } from "react";
import AuthScreen from "../../components/design/AuthScreen";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <AuthScreen mode="reset" />
    </Suspense>
  );
}
