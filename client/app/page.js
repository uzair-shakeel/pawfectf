"use client";

import { Suspense } from "react";
import HomeView from "../components/design/HomeView";

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeView />
    </Suspense>
  );
}
