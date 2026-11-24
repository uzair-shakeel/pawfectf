"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { useAuth } from "../../../lib/auth/AuthContext";
import { deleteLostFound, getUserLostFound } from "../../../services/lostFoundService";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/$/, "");

function photo(entry) {
  const raw = entry?.images?.[0];
  const src = typeof raw === "string" ? raw : raw?.url || "";
  if (!src) return "/assets/lost.jpg";
  if (/^https?:\/\//i.test(src) || src.startsWith("/")) return src;
  return API_BASE ? `${API_BASE}/${src.replace(/^[/\\]+/, "")}` : "/assets/lost.jpg";
}

export default function DashboardLostFoundPage() {
  const { getToken } = useAuth();
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    getUserLostFound(getToken).then((list) => setEntries(Array.isArray(list) ? list : [])).catch(() => setEntries([]));
  }, [getToken]);

  const remove = async (id) => {
    if (!window.confirm("Usunąć zgłoszenie?")) return;
    await deleteLostFound(id, getToken);
    setEntries((current) => current.filter((entry) => entry._id !== id));
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Zaginione i znalezione</p>
          <h1>Twoje zgłoszenia</h1>
          <p>Zwierzęta, które zgłosiłeś jako zaginione albo znalezione.</p>
        </div>
        <Link className="btn btn-primary" href="/dashboard/lost-found/new"><Plus />Nowe zgłoszenie</Link>
      </div>
      <div className="dashboard-grid">
        {entries.map((entry) => (
          <article className="animal-card" key={entry._id}>
            <div className="animal-image">
              <img src={photo(entry)} alt="" />
              <span className="badge">{entry.type === "Found" ? "Znalezione" : "Zaginione"}</span>
            </div>
            <div className="animal-content">
              <h2>{entry.title || entry.species || "Zwierzę"}</h2>
              <p>{entry.breed || entry.species}</p>
              <div className="animal-meta"><MapPin />{entry.location?.city || "Brak miejscowości"}</div>
            </div>
            <div className="animal-actions">
              <Link className="btn btn-secondary" href={`/website/lost-found/${entry._id}`}>Szczegóły</Link>
              <button className="icon-btn" type="button" aria-label="Usuń" onClick={() => remove(entry._id)}><Trash2 /></button>
            </div>
          </article>
        ))}
        {entries.length === 0 && (
          <div className="empty-panel">
            <h2>Brak zgłoszeń</h2>
            <p>Dodaj miejsce, datę i zdjęcie, żeby społeczność mogła pomóc.</p>
            <Link className="btn btn-primary" href="/dashboard/lost-found/new">Zgłoś zwierzaka</Link>
          </div>
        )}
      </div>
    </>
  );
}
