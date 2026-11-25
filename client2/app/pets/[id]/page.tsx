import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getListing } from "@/lib/server/backend";
import { PetDetail, type Pet } from "@/components/pets/PetDetail";
import { PetShell } from "@/components/pets/PetShell";

type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pet = await getListing((await params).id);
  if (!pet || pet.status !== "active")
    return { title: "Ogłoszenie niedostępne | RafRaf" };
  return {
    title: `${pet.name} — ${pet.city} | RafRaf`,
    description: pet.description.slice(0, 160),
  };
}
export default async function Page({ params }: Props) {
  const pet = await getListing((await params).id);
  if (!pet || pet.status !== "active") notFound();
  return (
    <PetShell petId={pet.id}>
      <PetDetail pet={pet as Pet} />
    </PetShell>
  );
}
