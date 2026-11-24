import { publicListings } from "@/lib/server/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  return new Response(
    "const pets = " +
      JSON.stringify(await publicListings()).replace(/</g, "\\u003c") +
      ";",
    {
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "no-store",
      },
    },
  );
}
