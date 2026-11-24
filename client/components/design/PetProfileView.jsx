"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Heart,
  MapPin,
  MessagesSquare,
  PawPrint,
  Phone,
  Share2,
  UserRound,
} from "lucide-react";
import DesignShell from "./DesignShell";
import PetCard from "./PetCard";
import { useFavorites } from "./FavoritesContext";
import { ageLabel, normalizePet } from "./pets";
import { getAllPets, getPetById } from "../../services/petService";
import { getPublicUserInfo } from "../../services/userService";
import { getDemoPetById, mergeWithDemoPets } from "../../lib/demoPets";
import { useAuth } from "../../lib/auth/AuthContext";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "").trim().replace(/\/$/, "");

function ownerName(owner, pet) {
  if (!owner) return pet.sellerName;
  const full = [owner.firstName, owner.lastName].filter(Boolean).join(" ");
  return owner.name || full || owner.shelterName || pet.sellerName;
}

export default function PetProfileView() {
  return (
    <DesignShell>
      <PetProfileContent />
    </DesignShell>
  );
}

function PetProfileContent() {
  const { petId } = useParams();
  const router = useRouter();
  const { user, token, getToken } = useAuth();
  const { has, toggle } = useFavorites();
  const [pet, setPet] = useState(null);
  const [owner, setOwner] = useState(null);
  const [related, setRelated] = useState([]);
  const [index, setIndex] = useState(0);
  const [error, setError] = useState("");
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    if (!petId) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const demo = getDemoPetById(petId);
        const data = demo || await getPetById(petId, getToken);
        if (cancelled) return;
        const normalized = normalizePet(data);
        if (data?.location?.city) normalized.city = data.location.city;
        setPet(normalized);
        setIndex(0);
        if (demo) {
          setOwner({ firstName: demo.shelter?.name || "Schronisko" });
        } else if (data?.createdBy) {
          try {
            setOwner(await getPublicUserInfo(data.createdBy));
          } catch {
            setOwner(null);
          }
        }
        const list = mergeWithDemoPets((await getAllPets().catch(() => [])) || [])
          .map(normalizePet)
          .filter((item) => item.id !== normalized.id);
        const same = list.filter((item) => item.species === normalized.species);
        setRelated((same.length ? same : list).slice(0, 4));
      } catch {
        if (!cancelled) setError("Nie udało się wczytać ogłoszenia.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [petId, getToken]);

  const startChat = async () => {
    if (!user) {
      router.push("/sign-in");
      return;
    }
    try {
      const authToken = token || getToken() || localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/chat/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({ petId, ownerId: pet?.raw?.createdBy }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data?.message || "Nie udało się otworzyć rozmowy.");
        return;
      }
      const chat = Array.isArray(data) ? data[0] : data?.chat || data;
      const chatId = chat?._id || null;
      router.push(chatId ? `/dashboard/messages?chatId=${encodeURIComponent(chatId)}` : "/dashboard/messages");
    } catch {
      alert("Nie udało się otworzyć rozmowy.");
    }
  };

  const share = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      alert("Skopiowano link do ogłoszenia.");
    } catch {
      alert(url);
    }
  };

  if (error) {
    return (
      <main id="main" className="container section">
        <h1>{error}</h1>
        <Link className="button button-primary" href="/website/pets">Wróć do ogłoszeń</Link>
      </main>
    );
  }

  if (!pet) {
    return (
      <main id="main" className="container section"><p>Wczytywanie ogłoszenia…</p></main>
    );
  }

  const photos = pet.images;
  const caregiver = ownerName(owner, pet);
  const phone = owner?.phone || pet.phone;
  const age = ageLabel(pet.age);
  const [ageValue, ...ageUnit] = age === "—" ? ["—"] : age.split(" ");
  const show = (next) => setIndex((next + photos.length) % photos.length);

  return (
    <>
      <main id="main" className="pet-profile container">
        <div className="profile-navigation">
          <Link className="profile-back" href="/website/pets">
            <ArrowLeft />
            Wszystkie ogłoszenia
          </Link>
          <nav aria-label="Okruszki">
            <Link href="/">Strona główna</Link>
            <ChevronRight />
            <Link href="/website/pets">Zwierzęta</Link>
            <ChevronRight />
            <span>{pet.name}</span>
          </nav>
        </div>
        <section className="profile-hero" aria-labelledby="pet-name">
          <div className="profile-gallery" data-gallery="" aria-label={`Zdjęcia: ${pet.name}`}>
            <div className="profile-photo">
              <div className="gallery-viewport" role="button" tabIndex={0} aria-label="Otwórz zdjęcia" onClick={() => setLightbox(true)}>
                <div className="gallery-track" style={{ transform: `translateX(-${index * 100}%)` }}>
                  {photos.map((src, photoIndex) => (
                    <div className="gallery-slide" key={`${src}-${photoIndex}`} aria-hidden={photoIndex !== index} style={{ "--gallery-background": `url("${src}")` }}>
                      <img src={src} alt={`${pet.name} — zdjęcie ${photoIndex + 1}`} width="1200" height="900" draggable="false" />
                    </div>
                  ))}
                </div>
                <span className="gallery-expand"><Expand /></span>
              </div>
              {photos.length > 1 && (
                <>
                  <button className="gallery-arrow gallery-prev" type="button" aria-label="Poprzednie zdjęcie" onClick={() => show(index - 1)}><ChevronLeft /></button>
                  <button className="gallery-arrow gallery-next" type="button" aria-label="Następne zdjęcie" onClick={() => show(index + 1)}><ChevronRight /></button>
                  <span className="gallery-counter">{index + 1} / {photos.length}</span>
                </>
              )}
            </div>
            <div className="gallery-thumbnails">
              {photos.map((src, photoIndex) => (
                <button key={`${src}-thumb-${photoIndex}`} type="button" aria-label={`Zdjęcie ${photoIndex + 1}`} aria-pressed={photoIndex === index} onClick={() => setIndex(photoIndex)}>
                  <img src={src} alt="" width="120" height="90" />
                </button>
              ))}
            </div>
          </div>
          <div className="profile-summary">
            <div className="profile-topline">
              <div className="profile-title">
                <h1 id="pet-name">{pet.name}</h1>
                <p className="profile-breed">{pet.breed}</p>
              </div>
              <div className="profile-tools">
                <button className="icon-button" type="button" aria-label="Zapisz w ulubionych" aria-pressed={has(pet.id)} onClick={() => toggle(pet.id)}>
                  <Heart />
                </button>
                <button className="icon-button" type="button" aria-label="Udostępnij" onClick={share}>
                  <Share2 />
                </button>
              </div>
            </div>
            <dl className="profile-facts">
              <div>
                <dt>Wiek</dt>
                <dd>{ageValue}{ageUnit.length ? <span>{ageUnit.join(" ")}</span> : null}</dd>
              </div>
              <div>
                <dt>Płeć</dt>
                <dd className="profile-sex">{pet.sex || "—"}</dd>
              </div>
            </dl>
            <div className="profile-meta">
              <div className="profile-location">
                <MapPin />
                <div>
                  <strong>{pet.city || "Polska"}</strong>
                  {pet.region ? <span>{pet.region}</span> : null}
                </div>
              </div>
              <div className="profile-guardian">
                <UserRound />
                <div>
                  <span>Pod opieką</span>
                  <strong>{caregiver}</strong>
                </div>
              </div>
            </div>
            <div className="profile-contact">
              <button className="button button-primary profile-contact-link" type="button" onClick={startChat}>
                <MessagesSquare />
                Napisz do opiekuna
                <ArrowUpRight />
              </button>
              <p className="profile-contact-hint">Najpierw rozmowa. Potem wspólne spotkanie.</p>
            </div>
          </div>
        </section>
        <div className="profile-information">
          <section className="profile-story">
            <div className="profile-section-heading">
              <PawPrint />
              <h2>Poznaj mnie</h2>
            </div>
            {pet.tags.length > 0 && (
              <div className="profile-tags">
                {pet.tags.map((tag) => <span key={tag}>{tag}</span>)}
              </div>
            )}
            <p className="profile-description">{pet.description || "Opiekun nie dodał jeszcze dłuższego opisu."}</p>
          </section>
          <section className="profile-owner" id="opiekun">
            <div className="profile-section-heading">
              <MessagesSquare />
              <h2>Porozmawiaj z opiekunem</h2>
            </div>
            <div className="profile-owner-summary">
              <span className="profile-owner-avatar">
                {owner?.image || owner?.profilePicture ? <img src={owner.image || owner.profilePicture} alt="" /> : <UserRound />}
              </span>
              <span>
                <strong>{caregiver}</strong>
                {pet.city}
              </span>
            </div>
            <p>Zapytaj o potrzeby zwierzaka i umów się na spotkanie.</p>
            <div className="profile-owner-actions">
              {phone ? (
                <a className="button button-secondary" href={`tel:${String(phone).replace(/[^\d+]/g, "")}`}>
                  <Phone />
                  {phone}
                </a>
              ) : null}
              <button className="button button-primary" type="button" onClick={startChat}>
                Wyślij wiadomość
                <ArrowUpRight />
              </button>
            </div>
          </section>
        </div>
        {related.length > 0 && (
          <section className="profile-related">
            <div className="section-heading">
              <h2>Oni też czekają na dom</h2>
              <Link className="text-button" href="/website/pets">
                Zobacz wszystkie
                <ArrowRight />
              </Link>
            </div>
            <div className="pet-grid">
              {related.map((item) => <PetCard key={item.id} pet={item} />)}
            </div>
          </section>
        )}
      </main>
      {lightbox && (
        <dialog className="photo-lightbox" open onClick={(event) => { if (event.target === event.currentTarget) setLightbox(false); }}>
          <div className="lightbox-shell">
            <header className="lightbox-header">
              <div className="lightbox-heading">
                <h2>{pet.name}</h2>
                <p className="lightbox-subtitle">{[pet.breed, pet.city].filter(Boolean).join(" · ")}</p>
              </div>
              <button className="lightbox-control lightbox-close" type="button" aria-label="Zamknij galerię" onClick={() => setLightbox(false)}>×</button>
            </header>
            <div className="lightbox-body">
              <button className="lightbox-control lightbox-prev" type="button" aria-label="Poprzednie zdjęcie" onClick={() => show(index - 1)}>‹</button>
              <div className="lightbox-stage">
                <img className="lightbox-image" src={photos[index]} alt={pet.name} />
              </div>
              <button className="lightbox-control lightbox-next" type="button" aria-label="Następne zdjęcie" onClick={() => show(index + 1)}>›</button>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
