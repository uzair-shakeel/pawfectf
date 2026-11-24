"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  HeartHandshake,
  HousePlus,
  MessagesSquare,
  Plus,
  RotateCcw,
  SearchCheck,
  SearchX,
  UserRound,
} from "lucide-react";
import DesignShell from "./DesignShell";
import SearchWorkbench, { EMPTY_FILTERS } from "./SearchWorkbench";
import PetCard from "./PetCard";
import { catalogQuery, filterPets, listingNoun, normalizePet } from "./pets";
import { mergeWithDemoPets } from "../../lib/demoPets";

const GUIDES = {
  home: {
    label: "Pierwsze dni",
    title: "Nowy członek rodziny. Jak przygotować dom?",
    image: "/assets/guide-home.jpg",
    body: "Pierwsze dni powinny być spokojne i przewidywalne. Przygotuj jedną bezpieczną przestrzeń, legowisko, miski i znaną karmę. Schowaj przewody i środki czystości, ogranicz gości i pozwól zwierzakowi samemu zbliżyć się do Ciebie.",
  },
  adoption: {
    label: "Pierwsze spotkanie",
    title: "Najpierw poznajcie siebie.",
    image: "/assets/guide-dog.jpg",
    body: "Opowiedz o swojej codzienności: ile czasu jesteś poza domem, czy mieszkają z Tobą dzieci lub inne zwierzęta i ile ruchu możesz zapewnić. Zapytaj o typowy dzień zwierzaka, jego obawy i warunki adopcji. Nie musisz decydować od razu.",
  },
  cat: {
    label: "Koci świat",
    title: "Po kociemu, czyli powoli.",
    image: "/assets/guide-cat.jpg",
    body: "Zacznij od jednego spokojnego pokoju z kryjówką, drapakiem i kuwetą. Nie wyciągaj kota z kryjówki. Kolejne pomieszczenia udostępniaj dopiero wtedy, gdy swobodnie porusza się po swojej bazie.",
  },
  checklist: {
    label: "Lista pytań",
    title: "Przed pierwszym „cześć”.",
    image: "",
    body: "Zapytaj o wiek i pochodzenie, rytm dnia, dietę, dokumenty zdrowotne, reakcję na ludzi, dzieci i inne zwierzęta, samotność oraz warunki przekazania. Opowiedz też o swoim mieszkaniu i doświadczeniu.",
  },
};

export default function HomeView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pets, setPets] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [guide, setGuide] = useState(null);

  useEffect(() => {
    if (searchParams.get("__clerk_db_jwt")) {
      router.replace("/dashboard/profile");
    }
  }, [router, searchParams]);

  useEffect(() => {
    let cancelled = false;
    import("../../services/petService").then(({ getAllPets }) => {
      getAllPets()
        .then((list) => {
          if (cancelled) return;
          const adoption = (list || []).filter((pet) => pet.type !== "food_donation");
          setPets(mergeWithDemoPets(adoption, 8).map(normalizePet));
        })
        .catch(() => {
          if (!cancelled) setPets(mergeWithDemoPets([], 8).map(normalizePet));
        });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => filterPets(pets, filters), [pets, filters]);
  const visible = filtered.slice(0, 8);
  const changed = filters.species !== "all" || filters.location || filters.age !== "all" || filters.sex !== "all" || filters.seller !== "all";
  const addHref = "/dashboard/pets/add";

  return (
    <DesignShell>
      <main id="main">
        <section className="container hero">
          <div className="hero-copy">
            <p className="section-label">Zwierzęta do adopcji</p>
            <h1>
              <span>Nowy przyjaciel.</span>
              <span>Nowy początek.</span>
            </h1>
            <p>Poznaj zwierzaki, które czekają na dom. Wasza wspólna historia może zacząć się tutaj.</p>
            <Link className="button button-primary hero-cta" href="/website/pets">
              Przeglądaj ogłoszenia
              <ArrowUpRight />
            </Link>
          </div>
          <figure className="hero-visual">
            <div className="hero-portrait">
              <img
                src="/assets/hero-companions.png"
                alt="Złoty pies i kremowo-rudy kot siedzący obok siebie — ilustracja 3D"
                width="1536"
                height="1024"
                fetchPriority="high"
              />
              <svg className="hero-blink-overlay" viewBox="0 0 1536 1024" aria-hidden="true" focusable="false">
                <defs>
                  <radialGradient id="blink-feather">
                    <stop offset="65%" stopColor="white" />
                    <stop offset="100%" stopColor="white" stopOpacity="0" />
                  </radialGradient>
                  <mask id="dog-eyelids" maskUnits="userSpaceOnUse" x="0" y="0" width="1536" height="1024">
                    <ellipse cx="703" cy="124" rx="52" ry="38" fill="url(#blink-feather)" />
                    <ellipse cx="832" cy="159" rx="50" ry="38" fill="url(#blink-feather)" />
                  </mask>
                  <mask id="cat-eyelids" maskUnits="userSpaceOnUse" x="0" y="0" width="1536" height="1024">
                    <ellipse cx="953" cy="419" rx="44" ry="40" fill="url(#blink-feather)" />
                    <ellipse cx="1026" cy="454" rx="44" ry="40" fill="url(#blink-feather)" />
                  </mask>
                </defs>
                <image className="hero-blink hero-blink-dog" href="/assets/hero-companions-blink.png" width="1536" height="1024" mask="url(#dog-eyelids)" />
                <image className="hero-blink hero-blink-cat" href="/assets/hero-companions-blink.png" width="1536" height="1024" mask="url(#cat-eyelids)" />
              </svg>
            </div>
          </figure>
        </section>

        <section className="container search-section" id="wyszukiwarka" aria-label="Wyszukiwanie zwierząt">
          <SearchWorkbench
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters(EMPTY_FILTERS)}
            submitToCatalog
          />
        </section>

        <section className="container section listings-section" id="ogloszenia">
          <div className="section-heading">
            <div>
              <h2>Najnowsze ogłoszenia</h2>
              <p aria-live="polite">
                {changed ? `Znaleziono: ${filtered.length} ${listingNoun(filtered.length)}.` : "Zwierzęta czekające na nowy dom."}
              </p>
            </div>
            <div className="listing-controls">
              <label className="sort-label">
                Sortuj
                <select value={filters.sort} onChange={(event) => setFilters({ ...filters, sort: event.target.value })}>
                  <option value="newest">Najnowsze</option>
                  <option value="age-youngest">Wiek: najmłodsze</option>
                  <option value="age-oldest">Wiek: najstarsze</option>
                </select>
              </label>
            </div>
          </div>
          <div className="pet-grid">
            {visible.map((pet) => <PetCard key={pet.id} pet={pet} />)}
          </div>
          <div className="empty-state" hidden={filtered.length > 0}>
            <SearchX className="empty-icon" />
            <h3>Brak pasujących ogłoszeń.</h3>
            <p>Zmień lokalizację lub pozostałe filtry.</p>
            <button className="button button-primary" type="button" onClick={() => setFilters(EMPTY_FILTERS)}>
              <RotateCcw />
              Pokaż wszystkie
            </button>
          </div>
          <div className="listings-bottom">
            <Link className="button button-outline" href={catalogQuery(filters)}>
              Zobacz wszystkie ogłoszenia
              <ArrowRight />
            </Link>
          </div>
        </section>

        <section className="adoption-section" id="adopcja">
          <div className="container adoption-layout">
            <img src="/assets/guide-home.jpg" alt="Rodzina spacerująca z psem" loading="lazy" width="1000" height="667" />
            <div>
              <p className="section-label">Adopcja</p>
              <h2>Dobry dom<br />zmienia wiele.</h2>
              <p>Poznaj zwierzęta ze schronisk i fundacji. Zapytaj o ich historię, charakter i potrzeby — i sprawdź, czy do siebie pasujecie.</p>
              <Link className="button button-primary" href="/website/pets">
                Zobacz zwierzaki do adopcji
                <ArrowRight />
              </Link>
            </div>
          </div>
        </section>

        <section className="container section how-section" id="jak-to-dziala">
          <div className="section-heading">
            <h2>Jak to działa</h2>
            <button className="text-button" type="button" onClick={() => setGuide(GUIDES.checklist)}>
              Przed pierwszym spotkaniem
              <ArrowUpRight />
            </button>
          </div>
          <div className="steps-grid">
            <article>
              <span className="step-icon" aria-hidden="true"><SearchCheck /></span>
              <h3>Wybierz ogłoszenie</h3>
              <p>Sprawdź lokalizację, wiek i potrzeby zwierzaka. Zapisz interesujące ogłoszenia.</p>
            </article>
            <article>
              <span className="step-icon" aria-hidden="true"><MessagesSquare /></span>
              <h3>Poznaj opiekuna</h3>
              <p>Porozmawiaj, zadaj pytania i umów się na spotkanie ze zwierzakiem.</p>
            </article>
            <article>
              <span className="step-icon" aria-hidden="true"><HousePlus /></span>
              <h3>Przygotuj się na zmianę</h3>
              <p>Ustal szczegóły przekazania i przygotuj dom na nowego towarzysza.</p>
            </article>
          </div>
        </section>

        <section className="container section people-section" id="opiekunowie">
          <div className="section-heading">
            <h2>Znajdź właściwego opiekuna</h2>
            <p>Bezpośredni kontakt. Czas na pytania.</p>
          </div>
          <div className="people-grid">
            {[
              ["shelter", Building2, "Schroniska", "Poznaj zwierzęta, które czekają na dom w schronisku.", "Przeglądaj ogłoszenia"],
              ["foundation", HeartHandshake, "Fundacje", "Znajdź podopiecznego fundacji i poznaj jego historię.", "Znajdź zwierzaka"],
              ["private", UserRound, "Prywatni opiekunowie", "Porozmawiaj z osobą, która zna jego codzienne potrzeby.", "Zobacz ogłoszenia"],
            ].map(([seller, Icon, title, text, action]) => (
              <button key={seller} type="button" onClick={() => router.push(`/website/pets?seller=${seller}`)}>
                <h3>
                  <span className="guardian-title"><Icon /><span>{title}</span></span>
                  <ArrowUpRight />
                </h3>
                <p>{text}</p>
                <span>{action}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="container section community-section" aria-label="Pomoc zwierzętom">
          <div className="community-grid">
            <article id="pomagaj">
              <img src="/assets/support.jpg" alt="Napełnianie miski psa" loading="lazy" width="1000" height="667" />
              <div className="community-copy">
                <p className="section-label">Wsparcie</p>
                <h2>Pomóż w codziennej opiece.</h2>
                <p>Sprawdź, jak wesprzeć zwierzęta i ich opiekunów.</p>
                <Link className="text-button" href="/website/food-donations">
                  Zobacz możliwości pomocy
                  <ArrowUpRight />
                </Link>
              </div>
            </article>
            <article id="zaginione">
              <img src="/assets/lost.jpg" alt="Pies odnajdujący opiekunkę na spacerze" loading="lazy" width="1200" height="800" />
              <div className="community-copy">
                <p className="section-label">Zaginione i znalezione</p>
                <h2>Pomóż wrócić do domu.</h2>
                <p>Zobacz ogłoszenia w okolicy lub zgłoś zaginięcie.</p>
                <div className="community-links">
                  <Link className="text-button" href="/website/lost-found">
                    Przeglądaj ogłoszenia
                    <ArrowUpRight />
                  </Link>
                  <Link href="/dashboard/lost-found/new">Zgłoś zaginięcie</Link>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section className="container section guides-section" id="poradnik">
          <div className="section-heading">
            <h2>Warto wiedzieć</h2>
            <p>Przed decyzją i po powrocie do domu.</p>
          </div>
          <div className="guide-grid">
            {[
              ["home", "/assets/guide-home.jpg", "Spacer z psem w parku", "Przygotowanie domu", "Nowy zwierzak w domu.", "Od czego zacząć?"],
              ["adoption", "/assets/pet-reksio.jpg", "Beagle podczas spaceru", "Pierwsze spotkanie", "O co zapytać", "opiekuna zwierzaka?"],
              ["cat", "/assets/pet-kicia.jpg", "Rudy kot w domowym otoczeniu", "Życie z kotem", "Spokojny początek.", "Pierwsze dni razem."],
            ].map(([id, src, alt, kicker, line1, line2]) => (
              <button key={id} className="guide-card" type="button" onClick={() => setGuide(GUIDES[id])}>
                <img src={src} alt={alt} loading="lazy" width="1000" height="667" />
                <span>{kicker}</span>
                <h3>{line1}<br />{line2}<ArrowUpRight /></h3>
              </button>
            ))}
          </div>
        </section>

        <section className="container section faq-section" id="faq">
          <div className="faq-layout">
            <div>
              <h2>Pytania i odpowiedzi</h2>
              <p>Najważniejsze informacje w jednym miejscu.</p>
            </div>
            <div className="faq-list">
              {[
                ["Jak znaleźć odpowiedniego zwierzaka?", "Wybierz gatunek i lokalizację. Możesz też określić wiek i płeć zwierzaka. Sprawdź charakter i potrzeby, a następnie porozmawiaj z opiekunem."],
                ["Jak wygląda proces adopcji?", "Poznaj zwierzaka i porozmawiaj z jego opiekunem. Ustalcie możliwość spotkania, potrzeby zwierzęcia oraz warunki adopcji."],
                ["Jak dodać ogłoszenie?", "Wybierz „Dodaj ogłoszenie”, dodaj zdjęcie i opisz zwierzaka. Po zalogowaniu ogłoszenie zapisuje się na Twoim koncie i trafia do publikacji."],
                ["Co zrobić, gdy zwierzak zaginął?", "Przygotuj aktualne zdjęcie, miejsce i datę zaginięcia oraz opis cech szczególnych. Link „Zgłoś zaginięcie” otwiera formularz zgłoszenia."],
              ].map(([question, answer]) => (
                <details key={question}>
                  <summary>{question}<Plus /></summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="container seller-cta">
          <div>
            <h2>Szukasz domu dla zwierzaka?</h2>
            <p>Dodaj zdjęcia, opis i najważniejsze informacje.</p>
          </div>
          <Link className="button button-primary" href={addHref}>
            Dodaj ogłoszenie
            <Plus />
          </Link>
        </section>
      </main>

      {guide ? <GuideDialog guide={guide} onClose={() => setGuide(null)} /> : null}
    </DesignShell>
  );
}

function GuideDialog({ guide, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return undefined;
    dialog.showModal();
    const onCancel = (event) => {
      event.preventDefault();
      onClose();
    };
    dialog.addEventListener("cancel", onCancel);
    return () => {
      dialog.removeEventListener("cancel", onCancel);
      if (dialog.open) dialog.close();
    };
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      className="modal"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-top">
        <span className="modal-brand">rafraf.</span>
        <button className="icon-button" type="button" aria-label="Zamknij okno" onClick={onClose}>
          <Plus style={{ transform: "rotate(45deg)" }} />
        </button>
      </div>
      <div id="modal-content">
        {guide.image ? <img className="detail-hero" src={guide.image} alt="" /> : null}
        <span className="eyebrow">{guide.label}</span>
        <h2 className="modal-heading">{guide.title}</h2>
        <div className="guide-copy"><p>{guide.body}</p></div>
        <div className="detail-actions">
          <Link className="button button-primary" href="/website/pets" onClick={onClose}>
            Poznaj zwierzaki
            <ArrowRight />
          </Link>
        </div>
      </div>
    </dialog>
  );
}
