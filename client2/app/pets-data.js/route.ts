import { publicListings } from "@/lib/server/backend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  let pets: unknown[] = [];
  try {
    pets = await publicListings();
  } catch (error) {
    console.error("Unable to load listings", error);
  }
  return new Response(
    "const pets = " +
      JSON.stringify(pets).replace(/</g, "\\u003c") +
      ";",
    {
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "no-store",
      },
    },
  );
}
