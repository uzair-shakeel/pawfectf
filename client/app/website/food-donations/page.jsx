"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import DesignShell from "../../../components/design/DesignShell";
import { getAllPets } from "../../../services/petService";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/$/, "");

function photo(pet) {
  const raw = pet?.images?.[0];
  const src = typeof raw === "string" ? raw : raw?.url || "";
  if (!src) return "/assets/support.jpg";
  if (/^https?:\/\//i.test(src) || src.startsWith("/")) return src;
  return API_BASE ? `${API_BASE}/${src.replace(/^[/\\]+/, "")}` : "/assets/support.jpg";
}

export default function FoodDonationsPage() {
  const [pets, setPets] = useState([]);

  useEffect(() => {
    getAllPets()
      .then((data) => {
        const list = (Array.isArray(data) ? data : []).filter((pet) => pet.status === "Approved" && pet.type === "food_donation");
        list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
        setPets(list);
      })
      .catch(() => setPets([]));
  }, []);

  return (
    <DesignShell>
      <main id="main" className="container section">
        <div className="section-heading">
          <div>
            <p className="section-label">Wsparcie</p>
            <h1>Pomóż w codziennej opiece.</h1>
            <p>Zwierzęta, które potrzebują karmy i spokojnego wsparcia.</p>
          </div>
        </div>
        <div className="pet-grid">
          {pets.map((pet) => (
            <article className="pet-card" key={pet._id}>
              <Link className="pet-photo-button" href={`/website/food-donations/donate/${pet._id}`}>
                <img src={photo(pet)} alt={pet.name || "Zwierzak"} />
              </Link>
              <div className="pet-content">
                <div className="pet-title-line"><Link href={`/website/food-donations/donate/${pet._id}`}>{pet.name || pet.title || "Zwierzak"}</Link></div>
                <p className="pet-subtitle">{pet.breed || pet.species}</p>
                <div className="pet-location-block"><MapPin /><div><strong>{pet.location?.city || "Polska"}</strong></div></div>
                <Link className="text-button" href={`/website/food-donations/donate/${pet._id}`}>Wesprzyj <ArrowUpRight /></Link>
              </div>
            </article>
          ))}
        </div>
        {pets.length === 0 && <div className="empty-state"><h3>Brak zwierząt do wsparcia.</h3><p>Gdy opiekun doda ogłoszenie, pojawi się tutaj.</p></div>}
      </main>
    </DesignShell>
  );
}
