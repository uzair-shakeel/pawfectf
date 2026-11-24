"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, ChevronLeft, ChevronRight, Heart, House, MapPin } from "lucide-react";
import { ageParts } from "./pets";
import { useFavorites } from "./FavoritesContext";

function SexIcon({ sex }) {
  if (sex === "Samiec") {
    return (
      <svg className="sex-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="9" cy="15" r="6" />
        <path d="m13.3 10.7 7.2-7.2M15 3.5h5.5V9" />
      </svg>
    );
  }
  if (sex === "Samica") {
    return (
      <svg className="sex-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8" r="5" />
        <path d="M12 13v9M8 18h8" />
      </svg>
    );
  }
  return null;
}

export default function PetCard({ pet }) {
  const { has, toggle } = useFavorites();
  const [index, setIndex] = useState(0);
  const photos = pet.images || [];
  const age = ageParts(pet.age);
  const saved = has(pet.id);
  const href = `/website/pets/${pet.id}`;

  const step = (direction, event) => {
    event.preventDefault();
    event.stopPropagation();
    setIndex((current) => (current + direction + photos.length) % photos.length);
  };

  return (
    <article className="pet-card">
      <div className="pet-photo-wrap card-gallery" data-gallery="" aria-label={`Zdjęcia: ${pet.name}`}>
        <Link className="pet-photo-button gallery-viewport" href={href} aria-label={`Poznaj: ${pet.name}`}>
          <div className="gallery-track" style={{ transform: `translateX(-${index * 100}%)` }}>
            {photos.map((src, photoIndex) => (
              <div className="gallery-slide" key={`${src}-${photoIndex}`} aria-hidden={photoIndex !== index}>
                <img src={src} alt={`${pet.name} — ${pet.breed}, zdjęcie ${photoIndex + 1}`} loading="lazy" width="600" height="480" draggable="false" />
              </div>
            ))}
          </div>
        </Link>
        {photos.length > 1 && (
          <>
            <button type="button" className="gallery-arrow gallery-prev" aria-label={`Poprzednie zdjęcie ${pet.name}`} onClick={(event) => step(-1, event)}>
              <ChevronLeft />
            </button>
            <button type="button" className="gallery-arrow gallery-next" aria-label={`Następne zdjęcie ${pet.name}`} onClick={(event) => step(1, event)}>
              <ChevronRight />
            </button>
            <span className="gallery-counter" aria-live="polite">{index + 1} / {photos.length}</span>
          </>
        )}
        <button
          className="pet-save"
          type="button"
          aria-label={`${saved ? "Usuń z ulubionych" : "Zapisz w ulubionych"}: ${pet.name}`}
          aria-pressed={saved}
          onClick={() => toggle(pet.id)}
        >
          <Heart />
        </button>
      </div>
      <div className="pet-content">
        <div className="pet-title-line">
          <Link href={href}>{pet.name}</Link>
        </div>
        <p className="pet-subtitle">{pet.breed}</p>
        <div className="pet-specs">
          <div>
            <span>Wiek</span>
            <strong>{age.value}{age.unit ? <small>{age.unit}</small> : null}</strong>
          </div>
          <div>
            <span>Płeć</span>
            <strong className="spec-word">{pet.sex || "—"}<SexIcon sex={pet.sex} /></strong>
          </div>
        </div>
        <div className="pet-location-block">
          <MapPin />
          <div>
            <strong>{pet.city || "Polska"}</strong>
            {pet.region ? <span>{pet.region}</span> : null}
          </div>
        </div>
        <div className="pet-footer">
          <span>
            {pet.seller === "private" ? <House /> : <Building2 />}
            {pet.sellerName}
          </span>
        </div>
      </div>
    </article>
  );
}
