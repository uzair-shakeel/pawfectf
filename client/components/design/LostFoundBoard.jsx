"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, MapPin, Plus, Search } from "lucide-react";
import DesignShell from "./DesignShell";
import { getAllLostFound } from "../../services/lostFoundService";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/$/, "");

function photo(entry) {
  const raw = entry?.images?.[0];
  const src = typeof raw === "string" ? raw : raw?.url || "";
  if (!src) return "/assets/lost.jpg";
  if (/^https?:\/\//i.test(src) || src.startsWith("/")) return src;
  return API_BASE ? `${API_BASE}/${src.replace(/^[/\\]+/, "")}` : "/assets/lost.jpg";
}

function cityOf(entry) {
  return entry?.location?.city || entry?.city || "Polska";
}

export default function LostFoundBoard() {
  const searchParams = useSearchParams();
  const initial = searchParams.get("type") === "found" ? "Found" : searchParams.get("type") === "lost" ? "Lost" : "Lost";
  const [entries, setEntries] = useState([]);
  const [kind, setKind] = useState(initial);
  const [location, setLocation] = useState("");

  useEffect(() => {
    getAllLostFound().then((list) => setEntries(Array.isArray(list) ? list : [])).catch(() => setEntries([]));
  }, []);

  const visible = useMemo(() => entries.filter((entry) => {
    if (kind !== "All" && entry.type !== kind) return false;
    const city = cityOf(entry).toLowerCase();
    return !location || city.includes(location.toLowerCase());
  }), [entries, kind, location]);

  return (
    <DesignShell>
      <main id="main" className="community-main container missing-page">
        <section className="community-heading">
          <div className="missing-hero">
            <div>
              <span className="page-eyebrow"><MapPin />Zaginione i znalezione</span>
              <h1>Pomóż im<br />wrócić do domu.</h1>
              <p>Szukasz swojego zwierzaka albo spotkałeś go bez opiekuna? Każda informacja ma znaczenie.</p>
              <div className="page-actions">
                <Link className="button button-primary" href="/dashboard/lost-found/new?type=Lost"><Plus />Zgłoś zaginięcie</Link>
                <Link className="text-button" href="/dashboard/lost-found/new?type=Found">Znalazłem zwierzaka <ArrowUpRight /></Link>
              </div>
            </div>
            <figure className="missing-photo">
              <img src="/assets/lost.jpg" alt="Pies biegnący do swojej opiekunki w parku" width="1200" height="800" />
              <figcaption><span>Najlepszy kierunek? Z powrotem do domu.</span></figcaption>
            </figure>
          </div>
        </section>
        <section className="missing-board">
          <div className="board-heading">
            <h2>{kind === "Found" ? "Znalezione zwierzęta" : "Zaginione zwierzęta"}</h2>
            <nav className="page-tabs" aria-label="Rodzaj zgłoszenia">
              <button type="button" aria-current={kind === "Lost" ? "page" : undefined} onClick={() => setKind("Lost")}><Search />Zaginione</button>
              <button type="button" aria-current={kind === "Found" ? "page" : undefined} onClick={() => setKind("Found")}><MapPin />Znalezione</button>
            </nav>
          </div>
          <form className="missing-filters" onSubmit={(event) => event.preventDefault()}>
            <div className="community-field">
              <label htmlFor="missing-location">Miasto lub województwo</label>
              <div className="input-with-icon">
                <MapPin />
                <input id="missing-location" value={location} placeholder="Na przykład Warszawa" onChange={(event) => setLocation(event.target.value)} />
              </div>
            </div>
          </form>
          <div className="pet-grid">
            {visible.map((entry) => (
              <article className="pet-card report-card" key={entry._id}>
                <div className="pet-photo-wrap">
                  <img src={photo(entry)} alt={entry.title || "Zgłoszenie"} width="600" height="480" />
                  <span className="report-status">{entry.type === "Found" ? "Znaleziono" : "Zaginął"}</span>
                </div>
                <div className="pet-content">
                  <div className="pet-title-line"><Link href={`/website/lost-found/${entry._id}`}>{entry.title || entry.species || "Zwierzę"}</Link></div>
                  <p className="pet-subtitle">{entry.breed || entry.species}</p>
                  <div className="pet-location-block"><MapPin /><div><strong>{cityOf(entry)}</strong></div></div>
                  <Link className="text-button" href={`/website/lost-found/${entry._id}`}>Szczegóły <ArrowUpRight /></Link>
                </div>
              </article>
            ))}
          </div>
          {visible.length === 0 && <div className="empty-state"><h3>Brak zgłoszeń.</h3><p>Zmień miasto albo dodaj nowe zgłoszenie.</p></div>}
        </section>
      </main>
    </DesignShell>
  );
}
