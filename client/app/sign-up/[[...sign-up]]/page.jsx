"use client";

import { Suspense } from "react";
import AuthScreen from "../../../components/design/AuthScreen";

export default function SignUpPage() {
  return (
    <Suspense fallback={null}>
      <AuthScreen mode="signup" />
    </Suspense>
  );
}
