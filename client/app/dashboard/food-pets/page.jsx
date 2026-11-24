"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { useAuth } from "../../../lib/auth/AuthContext";
import { deletePet, getPetsByUserId } from "../../../services/petService";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/$/, "");

function photo(pet) {
  const raw = pet?.images?.[0];
  const src = typeof raw === "string" ? raw : raw?.url || "";
  if (!src) return "/assets/support.jpg";
  if (/^https?:\/\//i.test(src) || src.startsWith("/")) return src;
  return API_BASE ? `${API_BASE}/${src.replace(/^[/\\]+/, "")}` : "/assets/support.jpg";
}

export default function FoodPetsPage() {
  const { userId, getToken } = useAuth();
  const [pets, setPets] = useState([]);

  useEffect(() => {
    if (!userId) return;
    getPetsByUserId(userId, getToken)
      .then((list) => setPets((Array.isArray(list) ? list : []).filter((pet) => pet.type === "food_donation")))
      .catch(() => setPets([]));
  }, [userId, getToken]);

  const remove = async (id) => {
    if (!window.confirm("Usunąć to ogłoszenie?")) return;
    await deletePet(id, getToken);
    setPets((current) => current.filter((pet) => pet._id !== id));
  };

  return (
    <>
      <div className="donation-intro">
        <img src="/assets/support.jpg" alt="" />
        <div>
          <h2>Podaruj karmę.</h2>
          <p>Pokaż zwierzęta, które potrzebują jedzenia, i pozwól innym wesprzeć opiekę.</p>
          <Link className="btn btn-primary" href="/dashboard/food-pets/add"><Plus />Dodaj zwierzaka</Link>
        </div>
      </div>
      <div className="dashboard-grid">
        {pets.map((pet) => (
          <article className="animal-card" key={pet._id}>
            <div className="animal-image"><img src={photo(pet)} alt="" /><span className="badge">{pet.status || "Karmienie"}</span></div>
            <div className="animal-content">
              <h2>{pet.name || pet.title || "Zwierzak"}</h2>
              <p>{pet.breed || pet.species}</p>
              <div className="animal-meta"><MapPin />{pet.location?.city || "Polska"}</div>
            </div>
            <div className="animal-actions">
              <Link className="btn btn-secondary" href={`/website/food-donations/donate/${pet._id}`}>Wesprzyj</Link>
              <button className="icon-btn" type="button" aria-label="Usuń" onClick={() => remove(pet._id)}><Trash2 /></button>
            </div>
          </article>
        ))}
        {pets.length === 0 && <div className="empty-panel"><h2>Brak zwierząt do wsparcia</h2><p>Dodaj ogłoszenie, jeśli zwierzak potrzebuje karmy.</p></div>}
      </div>
    </>
  );
}
