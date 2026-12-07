import type { ReactNode } from "react";
import { headers } from "next/headers";
import { getPageConfig } from "@/lib/page-config";
import { getListing } from "@/lib/server/backend";
import { PageRuntime } from "@/components/PageRuntime";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata = {
  title: "RafRaf",
  description: "Pomagamy zwierzętom znaleźć dom.",
  icons: { icon: "/favicon.svg" },
};
export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7f4ee",
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const path = (await headers()).get("x-rafraf-path") || "/";
  const config = getPageConfig(path);
  const body = { ...config.body } as Record<string, string>;
  const className = body.class;
  delete body.class;
  if (body["data-page"] === "pet-detail") {
    const id = path.split("/").filter(Boolean)[1];
    body["data-pet-id"] = (await getListing(id))?.id || id;
  }
  return (
    <html
      lang="pl"
      data-palette="coconut"
      data-mode="light"
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(() => {
              const palettes = ["coconut", "coast", "forest"];
              const modes = ["light", "dark"];
              let saved = {};
              try {
                saved = JSON.parse(localStorage.getItem("rafraf-appearance-v1")) || {};
              } catch {}
              const query = new URLSearchParams(location.search);
              const palette = query.get("palette") || saved.palette;
              const mode = query.get("mode") || saved.mode;
              const root = document.documentElement;
              root.dataset.palette = palettes.includes(palette) ? palette : "coconut";
              root.dataset.mode = modes.includes(mode) ? mode : "light";
            })();`,
          }}
        />
        <base href="/" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;450;500;550;600;650;700&display=swap"
        />
        {config.styles.map((href) => (
          <link key={href} rel="stylesheet" href={href} />
        ))}
      </head>
      <body {...body} className={className} suppressHydrationWarning>
        {children}
        <PageRuntime scripts={config.scripts} />
      </body>
    </html>
  );
}
