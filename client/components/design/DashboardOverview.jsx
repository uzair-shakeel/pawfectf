"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Compass, HandHeart, Heart, MapPin, MessagesSquare, PawPrint, Plus, UserRound } from "lucide-react";
import { useAuth } from "../../lib/auth/AuthContext";
import { getPetsByUserId } from "../../services/petService";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/$/, "");

function photo(pet) {
  const raw = pet?.images?.[0];
  const src = typeof raw === "string" ? raw : raw?.url || raw?.src || "";
  if (!src) return "";
  if (/^https?:\/\//i.test(src) || src.startsWith("/")) return src;
  return API_BASE ? `${API_BASE}/${src.replace(/^[/\\]+/, "")}` : "";
}

export default function DashboardOverview() {
  const { user, userId, getToken } = useAuth();
  const [pets, setPets] = useState([]);
  const first = user?.firstName || user?.name?.split(" ")[0] || "";

  useEffect(() => {
    if (!userId) return;
    getPetsByUserId(userId, getToken)
      .then((list) => setPets((Array.isArray(list) ? list : []).filter((pet) => pet.type !== "food_donation")))
      .catch(() => setPets([]));
  }, [userId, getToken]);

  const active = pets.filter((pet) => pet.adoptionStatus !== "Adopted" && pet.status !== "Rejected");
  const setup = [Boolean(user?.firstName || user?.name), pets.length > 0, Boolean(user?.description)];
  const done = setup.filter(Boolean).length;

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Panel opiekuna</p>
          <h1>Mój panel</h1>
          <p>{first ? `Dobrze Cię widzieć, ${first}.` : "Dobrze Cię widzieć w RafRaf."} Tutaj zadbasz o swoje ogłoszenia i profil.</p>
        </div>
        <Link className="btn btn-primary" href="/dashboard/pets/add"><Plus />Dodaj zwierzaka</Link>
      </div>
      <section className="welcome-banner">
        <div>
          <span className="eyebrow"><Heart />Blisko zwierząt. Blisko ciebie.</span>
          <h2>Mały krok. Wielka zmiana.</h2>
          <p>Pomóż zwierzakowi znaleźć swój dom. Zacznij od ogłoszenia — przeprowadzimy Cię przez kolejne kroki.</p>
          <Link className="quiet-btn" href="/dashboard/pets/add"><Compass />Poznaj swój panel<ArrowRight /></Link>
        </div>
        <img src="/assets/hero-companions.png" alt="Pies i kot siedzący obok siebie" width="330" height="220" />
      </section>
      <div className="stats-grid">
        <Link className="stat-card" href="/dashboard/pets"><div className="stat-top">Moje ogłoszenia <PawPrint /></div><div className="stat-value">{pets.length}</div><p className="stat-foot">Aktywne: {active.length}</p></Link>
        <Link className="stat-card" href="/dashboard/messages"><div className="stat-top">Wiadomości <MessagesSquare /></div><div className="stat-value">—</div><p className="stat-foot">Przejdź do rozmów</p></Link>
        <Link className="stat-card" href="/wishlist"><div className="stat-top">Zapisane zwierzaki <Heart /></div><div className="stat-value">—</div><p className="stat-foot">Zobacz ulubione</p></Link>
        <Link className="stat-card" href="/dashboard/food-pets"><div className="stat-top">Pomoc <HandHeart /></div><div className="stat-value">{done}<span>/3</span></div><p className="stat-foot">Twój dobry początek</p></Link>
      </div>
      <div className="overview-columns">
        <div className="overview-primary">
          <section className="panel">
            <div className="panel-head">
              <div><h2>Twoje ogłoszenia</h2><p>Wszystkie historie, nad którymi pracujesz.</p></div>
              <Link className="quiet-btn" href="/dashboard/pets">Zobacz wszystkie<ArrowRight /></Link>
            </div>
            {pets.slice(0, 3).map((pet) => (
              <div className="listing-row" key={pet._id}>
                <img src={photo(pet) || "/assets/guide-home.jpg"} alt="" />
                <div className="row-info">
                  <h3>{pet.name || pet.title || "Zwierzak"}</h3>
                  <p>{[pet.breed, pet.location?.city].filter(Boolean).join(" · ") || "Uzupełnij szczegóły ogłoszenia"}</p>
                  <span className="badge">{pet.adoptionStatus || pet.status || "Ogłoszenie"}</span>
                </div>
                <Link className="icon-btn" href={`/dashboard/pets/${pet._id}/edit`} aria-label="Edytuj"><ArrowRight /></Link>
              </div>
            ))}
            {pets.length === 0 && (
              <div className="overview-empty">
                <span className="empty-symbol"><PawPrint /></span>
                <h3>Tu zaczyna się nowa historia.</h3>
                <p>Dodaj zdjęcie, opowiedz o zwierzaku i przygotuj jego pierwsze ogłoszenie.</p>
                <Link className="btn btn-secondary" href="/dashboard/pets/add"><Plus />Dodaj pierwszego zwierzaka</Link>
              </div>
            )}
          </section>
          <section className="panel section-spacer">
            <div className="panel-head">
              <h2>Wiadomości</h2>
              <Link className="quiet-btn" href="/dashboard/messages">Otwórz<ArrowRight /></Link>
            </div>
            <div className="message-empty">
              <span className="empty-symbol"><MessagesSquare /></span>
              <div><h3>Nie masz jeszcze rozmów.</h3><p>W tym miejscu znajdziesz swoje wiadomości.</p></div>
            </div>
          </section>
        </div>
        <div className="right-stack">
          <section className="panel setup-panel">
            <div className="stat-top"><h2>Twój dobry początek</h2><span className="setup-count">{done}/3</span></div>
            <p>Kilka prostych kroków, żeby lepiej się poznać.</p>
            <div className="progress-track" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={3}><span style={{ width: `${(done / 3) * 100}%` }} /></div>
            {[
              ["/dashboard/profile", "Uzupełnij profil", "Imię i miejscowość", UserRound],
              ["/dashboard/pets/add", "Dodaj zwierzaka", "Przygotuj pierwsze ogłoszenie", PawPrint],
              ["/dashboard/profile", "Opowiedz o sobie", "Kilka słów dla przyszłych opiekunów", MessagesSquare],
            ].map(([href, label, description, Icon], index) => (
              <Link className={`setup-item${setup[index] ? " is-complete" : ""}`} href={href} key={label}>
                <span className={setup[index] ? "done" : ""}>{setup[index] ? <Check /> : <Icon />}</span>
                <span><strong>{label}</strong><small>{description}</small></span>
                <ArrowRight />
              </Link>
            ))}
          </section>
          <section className="care-banner">
            <span className="care-icon"><HandHeart /></span>
            <div>
              <h3>Pomoc ma wiele form.</h3>
              <p>Pełna miska to też dobry początek. Zaplanuj przekazanie karmy.</p>
              <Link className="quiet-btn" href="/dashboard/food-pets">Podaruj karmę<ArrowRight /></Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
