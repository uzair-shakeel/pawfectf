"use client";

import { Suspense } from "react";
import AuthScreen from "../../../components/design/AuthScreen";

export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      <AuthScreen mode="login" />
    </Suspense>
  );
}
