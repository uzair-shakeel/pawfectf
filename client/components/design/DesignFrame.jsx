"use client";

import { useEffect } from "react";

const STYLES = [
  "/design/styles.css",
  "/design/appearance.css",
  "/design/refinements.css",
  "/design/compact.css",
  "/design/search.css",
  "/design/responsive.css",
  "/design/experience.css",
  "/design/catalog.css",
  "/design/gallery.css",
  "/design/navigation.css",
  "/design/mobile.css",
  "/design/pet-detail.css",
  "/design/dialogs.css",
  "/design/auth.css",
  "/design/contact.css",
  "/design/community.css",
  "/design/bridge.css",
];

const APPEARANCE_KEY = "rafraf-appearance-v1";

export function readAppearance() {
  try {
    return JSON.parse(localStorage.getItem(APPEARANCE_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

export function applyAppearance(next) {
  const root = document.documentElement;
  const palette = next.palette || root.dataset.palette || "coconut";
  const mode = next.mode || root.dataset.mode || "light";
  root.dataset.palette = palette;
  root.dataset.mode = mode;
  localStorage.setItem(APPEARANCE_KEY, JSON.stringify({ palette, mode }));
}

export default function DesignFrame({ children }) {
  useEffect(() => {
    const root = document.documentElement;
    const previous = {
      palette: root.dataset.palette,
      mode: root.dataset.mode,
    };
    const saved = readAppearance();
    root.dataset.palette = saved.palette || "coconut";
    root.dataset.mode = saved.mode || "light";
    root.lang = "pl";
    return () => {
      if (previous.palette) root.dataset.palette = previous.palette;
      else delete root.dataset.palette;
      if (previous.mode) root.dataset.mode = previous.mode;
      else delete root.dataset.mode;
    };
  }, []);

  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(APPEARANCE_KEY)})||"{}");document.documentElement.dataset.palette=s.palette||"coconut";document.documentElement.dataset.mode=s.mode||"light";}catch(e){document.documentElement.dataset.palette="coconut";document.documentElement.dataset.mode="light";}`,
        }}
      />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" />
      {STYLES.map((href) => (
        <link key={href} rel="stylesheet" href={href} />
      ))}
      {children}
    </>
  );
}
