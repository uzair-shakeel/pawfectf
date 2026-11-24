"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useAuth } from "../../lib/auth/AuthContext";
import { deletePet, getPetsByUserId } from "../../services/petService";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/$/, "");

function photo(pet) {
  const raw = pet?.images?.[0];
  const src = typeof raw === "string" ? raw : raw?.url || raw?.src || "";
  if (!src) return "/assets/guide-home.jpg";
  if (/^https?:\/\//i.test(src) || src.startsWith("/")) return src;
  return API_BASE ? `${API_BASE}/${src.replace(/^[/\\]+/, "")}` : "/assets/guide-home.jpg";
}

export default function DashboardListings() {
  const { userId, getToken } = useAuth();
  const [pets, setPets] = useState([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const load = () => {
    if (!userId) return;
    getPetsByUserId(userId, getToken)
      .then((list) => setPets((Array.isArray(list) ? list : []).filter((pet) => pet.type !== "food_donation")))
      .catch(() => setPets([]));
  };

  useEffect(() => { load(); }, [userId]);

  const remove = async (id) => {
    if (!window.confirm("Usunąć to ogłoszenie?")) return;
    await deletePet(id, getToken);
    setPets((current) => current.filter((pet) => pet._id !== id));
  };

  const counted = {
    all: pets.length,
    active: pets.filter((pet) => pet.adoptionStatus !== "Adopted" && pet.status !== "Rejected").length,
    adopted: pets.filter((pet) => pet.adoptionStatus === "Adopted").length,
  };

  const visible = pets.filter((pet) => {
    if (filter === "active" && (pet.adoptionStatus === "Adopted" || pet.status === "Rejected")) return false;
    if (filter === "adopted" && pet.adoptionStatus !== "Adopted") return false;
    const hay = `${pet.name || ""} ${pet.title || ""} ${pet.breed || ""} ${pet.location?.city || ""}`.toLowerCase();
    return hay.includes(query.toLowerCase());
  });

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Moje ogłoszenia</h1>
          <p>Zwierzęta, które dodałeś do adopcji.</p>
        </div>
        <Link className="btn btn-primary" href="/dashboard/pets/add"><Plus />Dodaj zwierzaka</Link>
      </div>
      <div className="listing-tools">
        <div className="tabs">
          {[
            ["all", "Wszystkie", counted.all],
            ["active", "Aktywne", counted.active],
            ["adopted", "Adoptowane", counted.adopted],
          ].map(([id, label, count]) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {label}<span>{count}</span>
            </button>
          ))}
        </div>
        <label className="listing-search">
          <Search />
          <input value={query} placeholder="Szukaj ogłoszenia" onChange={(event) => setQuery(event.target.value)} />
        </label>
      </div>
      <div className="listing-results"><p>{visible.length} {visible.length === 1 ? "ogłoszenie" : "ogłoszeń"}</p></div>
      <div className="listing-cards">
        {visible.map((pet) => (
          <article className="listing-card" key={pet._id}>
            <div className="listing-media">
              <span className="listing-cover"><img src={photo(pet)} alt={pet.name || pet.title || "Zwierzak"} /></span>
              <span className="badge">{pet.adoptionStatus || pet.status || "Ogłoszenie"}</span>
            </div>
            <div className="listing-content">
              <h2><Link href={`/website/pets/${pet._id}`}>{pet.name || pet.title || "Zwierzak"}</Link></h2>
              <p className="listing-breed">{pet.breed || pet.species || "Zwierzę"}</p>
              <div className="listing-location"><MapPin /><span>{pet.location?.city || "Brak miejscowości"}</span></div>
            </div>
            <div className="listing-actions">
              <Link className="btn btn-secondary" href={`/dashboard/pets/${pet._id}/edit`}><Pencil />Edytuj</Link>
              <button className="icon-btn listing-delete" type="button" aria-label="Usuń ogłoszenie" onClick={() => remove(pet._id)}><Trash2 /></button>
            </div>
          </article>
        ))}
        {visible.length === 0 && (
          <div className="empty-panel">
            <h2>Brak ogłoszeń</h2>
            <p>Dodaj zdjęcie i opis, żeby zwierzak mógł znaleźć dom.</p>
            <Link className="btn btn-primary" href="/dashboard/pets/add">Dodaj zwierzaka</Link>
          </div>
        )}
      </div>
    </>
  );
}
