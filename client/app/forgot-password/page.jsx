"use client";

import { Suspense } from "react";
import AuthScreen from "../../components/design/AuthScreen";

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={null}>
      <AuthScreen mode="forgot" />
    </Suspense>
  );
}
