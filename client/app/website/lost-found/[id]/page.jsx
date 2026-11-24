"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import DesignShell from "../../../../components/design/DesignShell";
import { getLostFoundById } from "../../../../services/lostFoundService";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/$/, "");

function photo(src) {
  if (!src) return "/assets/lost.jpg";
  if (typeof src !== "string") src = src.url || "";
  if (!src) return "/assets/lost.jpg";
  if (/^https?:\/\//i.test(src) || src.startsWith("/")) return src;
  return API_BASE ? `${API_BASE}/${src.replace(/^[/\\]+/, "")}` : "/assets/lost.jpg";
}

export default function LostFoundDetailPage() {
  const { id } = useParams();
  const [entry, setEntry] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    getLostFoundById(id).then(setEntry).catch(() => setError("Nie udało się wczytać zgłoszenia."));
  }, [id]);

  return (
    <DesignShell>
      <main id="main" className="container section">
        <Link className="text-button" href="/website/lost-found"><ArrowLeft />Wszystkie zgłoszenia</Link>
        {error && <h1>{error}</h1>}
        {!entry && !error && <p>Wczytywanie zgłoszenia…</p>}
        {entry && (
          <article className="profile-hero" style={{ marginTop: 24 }}>
            <img src={photo(entry.images?.[0])} alt={entry.title || "Zgłoszenie"} style={{ width: "100%", maxHeight: 460, objectFit: "cover", borderRadius: 8 }} />
            <div>
              <p className="section-label">{entry.type === "Found" ? "Znalezione" : "Zaginione"}</p>
              <h1>{entry.title || entry.species || "Zwierzę"}</h1>
              <p className="pet-subtitle">{entry.breed || entry.species}</p>
              <div className="pet-location-block"><MapPin /><div><strong>{entry.location?.city || "Polska"}</strong></div></div>
              <p className="profile-description" style={{ marginTop: 18 }}>{entry.description}</p>
              <div className="profile-owner-actions" style={{ marginTop: 20 }}>
                {entry.contactPhone && <a className="button button-secondary" href={`tel:${entry.contactPhone}`}><Phone />{entry.contactPhone}</a>}
                {entry.contactEmail && <a className="button button-primary" href={`mailto:${entry.contactEmail}`}><Mail />Napisz</a>}
              </div>
            </div>
          </article>
        )}
      </main>
    </DesignShell>
  );
}
