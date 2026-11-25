import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/server/backend";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const requestHeaders = await headers();
  const user = await getUser(
    new Request("http://rafraf.local", {
      headers: { cookie: requestHeaders.get("cookie") || "" },
    }),
  );
  if (!user)
    redirect(
      "/login/?returnTo=" +
        encodeURIComponent(
          requestHeaders.get("x-rafraf-path") || "/dashboard/",
        ),
    );
  return children;
}
