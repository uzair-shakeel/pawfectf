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

export interface Pet {
  id: string;
  name: string;
  breed: string;
  species: string;
  images: string[];
  age: number | null;
  sex: string;
  city: string;
  region: string;
  description: string;
  tags: string[];
  ownerName: string;
  ownerAvatar: string;
  ownerBio: string;
  phone: string;
  status: string;
}

export function PetDetail({ pet }: { pet: Pet }) {
  const images = pet.images || [];
  const years = pet.age !== null && pet.age >= 12 && pet.age % 12 === 0;
  const age = pet.age === null ? null : years ? pet.age / 12 : pet.age;
  const unit =
    age === null
      ? ""
      : years
        ? age === 1
          ? "rok"
          : age % 10 >= 2 && age % 10 <= 4 && (age % 100 < 12 || age % 100 > 14)
            ? "lata"
            : "lat"
        : "mies.";
  return (
    <main id="main" className="pet-profile container">
      <div className="profile-navigation">
        <a className="profile-back" href="/pets/">
          <ArrowLeft />
          Wszystkie ogłoszenia
        </a>
        <nav aria-label="Okruszki">
          <a href="/">Strona główna</a>
          <ChevronRight />
          <a href="/pets/">Zwierzęta</a>
          <ChevronRight />
          <span>{pet.name}</span>
        </nav>
      </div>
      <section className="profile-hero" aria-labelledby="pet-name">
        <div
          className="profile-gallery"
          data-gallery
          data-gallery-name={pet.name}
          aria-label={"Zdjęcia: " + pet.name}
        >
          <div className="profile-photo">
            <div
              className="gallery-viewport"
              tabIndex={0}
              role="button"
              data-gallery-open
              aria-label="Otwórz zdjęcia"
            >
              <div className="gallery-track">
                {images.map((src, index) => (
                  <div
                    className="gallery-slide"
                    key={src + index}
                    aria-hidden={index !== 0}
                  >
                    <img
                      src={src}
                      alt={`${pet.name} — zdjęcie ${index + 1}`}
                      width={1200}
                      height={900}
                      draggable={false}
                    />
                  </div>
                ))}
              </div>
              <span className="gallery-expand">
                <Expand />
              </span>
            </div>
            {images.length > 1 && (
              <>
                <button
                  className="gallery-arrow gallery-prev"
                  data-gallery-step="-1"
                  aria-label="Poprzednie zdjęcie"
                >
                  <ChevronLeft />
                </button>
                <button
                  className="gallery-arrow gallery-next"
                  data-gallery-step="1"
                  aria-label="Następne zdjęcie"
                >
                  <ChevronRight />
                </button>
                <span className="gallery-counter">1 / {images.length}</span>
              </>
            )}
          </div>
          <div className="gallery-thumbnails">
            {images.map((src, index) => (
              <button
                key={src + index}
                type="button"
                data-gallery-index={index}
                aria-label={"Zdjęcie " + (index + 1)}
                aria-pressed={index === 0}
              >
                <img src={src} alt="" width={120} height={90} />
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
              <button
                className="icon-button"
                data-save={pet.id}
                aria-label="Zapisz w ulubionych"
                aria-pressed="false"
              >
                <Heart />
              </button>
              <button
                className="icon-button"
                data-share={pet.id}
                aria-label="Udostępnij"
              >
                <Share2 />
              </button>
            </div>
          </div>
          <dl className="profile-facts">
            <div>
              <dt>Wiek</dt>
              <dd>
                {age ?? "—"}
                <span>{unit}</span>
              </dd>
            </div>
            <div>
              <dt>Płeć</dt>
              <dd className="profile-sex">{pet.sex}</dd>
            </div>
          </dl>
          <div className="profile-meta">
            <div className="profile-location">
              <MapPin />
              <div>
                <strong>{pet.city}</strong>
                {pet.region && <span>{pet.region}</span>}
              </div>
            </div>
            <div className="profile-guardian">
              <UserRound />
              <div>
                <span>Pod opieką</span>
                <strong>{pet.ownerName}</strong>
              </div>
            </div>
          </div>
          <div className="profile-contact">
            <button
              className="button button-primary profile-contact-link"
              data-contact-listing={pet.id}
            >
              <MessagesSquare />
              Napisz do opiekuna
              <ArrowUpRight />
            </button>
            <p className="profile-contact-hint">
              Najpierw rozmowa. Potem wspólne spotkanie.
            </p>
          </div>
        </div>
      </section>
      <div className="profile-information">
        <section className="profile-story">
          <div className="profile-section-heading">
            <PawPrint />
            <h2>Poznaj mnie</h2>
          </div>
          <div className="profile-tags">
            {(pet.tags || []).map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <p className="profile-description">{pet.description}</p>
        </section>
        <section className="profile-owner" id="opiekun">
          <div className="profile-section-heading">
            <MessagesSquare />
            <h2>Porozmawiaj z opiekunem</h2>
          </div>
          <div className="profile-owner-summary">
            <span className="profile-owner-avatar">
              {pet.ownerAvatar ? (
                <img src={pet.ownerAvatar} alt="" />
              ) : (
                <UserRound />
              )}
            </span>
            <span>
              <strong>{pet.ownerName}</strong>
              {pet.city}
            </span>
          </div>
          <p>
            {pet.ownerBio ||
              "Zapytaj o potrzeby zwierzaka i umów się na spotkanie."}
          </p>
          <div className="profile-owner-actions">
            {pet.phone && /^[+\d\s()-]{7,30}$/.test(pet.phone) && (
              <a
                className="button button-secondary"
                href={"tel:" + pet.phone.replace(/[^+\d]/g, "")}
              >
                <Phone />
                {pet.phone}
              </a>
            )}
            <button
              className="button button-primary"
              data-contact-listing={pet.id}
            >
              Wyślij wiadomość
              <ArrowUpRight />
            </button>
          </div>
        </section>
      </div>
      <section className="profile-related">
        <div className="section-heading">
          <h2>Oni też czekają na dom</h2>
          <a className="text-button" href="/pets/">
            Zobacz wszystkie
            <ArrowRight />
          </a>
        </div>
        <div id="related-pets" className="pet-grid" />
      </section>
    </main>
  );
}
