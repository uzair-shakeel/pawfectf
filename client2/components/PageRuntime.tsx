"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    rafrafPageBoot?: Promise<void>;
  }
}

export function PageRuntime({ scripts }: { scripts: readonly string[] }) {
  useEffect(() => {
    if (window.rafrafPageBoot) return;
    window.rafrafPageBoot = (async () => {
      for (const src of scripts) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = src;
          script.async = false;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error(`Unable to load ${src}`));
          document.body.appendChild(script);
        });
      }
    })().catch((error) => console.error("Page initialization failed", error));
  }, [scripts]);
  return null;
}
