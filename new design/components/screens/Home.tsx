import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function Home() {
  return (
    <>
      <a className={"skip-link"} href={"#main"}>
        {"Przejdź do treści"}
      </a>
      <SiteHeader />
      <main id={"main"}>
        <section className={"container hero"}>
          <div className={"hero-copy"}>
            <p className={"section-label"}>{"Zwierzęta do adopcji"}</p>
            <h1>
              <span>{"Nowy przyjaciel."}</span>
              <span>{"Nowy początek."}</span>
            </h1>
            <p>
              {
                "Poznaj zwierzaki, które czekają na dom. Wasza wspólna historia może zacząć się tutaj."
              }
            </p>
            <a className={"button button-primary hero-cta"} href={"/pets/"}>
              {"Przeglądaj ogłoszenia"}
              <i data-lucide={"arrow-up-right"}></i>
            </a>
          </div>
          <figure className={"hero-visual"}>
            <div className={"hero-portrait"}>
              <img
                src={"/assets/hero-companions.png"}
                alt={
                  "Złoty pies i kremowo-rudy kot siedzący obok siebie — ilustracja 3D"
                }
                width={"1536"}
                height={"1024"}
                fetchPriority={"high"}
                decoding={"async"}
              />
              <svg
                className={"hero-blink-overlay"}
                viewBox={"0 0 1536 1024"}
                aria-hidden={"true"}
                focusable={"false"}
              >
                <defs>
                  <radialGradient id={"blink-feather"}>
                    <stop offset={"65%"} stopColor={"white"}></stop>
                    <stop
                      offset={"100%"}
                      stopColor={"white"}
                      stopOpacity={"0"}
                    ></stop>
                  </radialGradient>
                  <mask
                    id={"dog-eyelids"}
                    maskUnits={"userSpaceOnUse"}
                    x={"0"}
                    y={"0"}
                    width={"1536"}
                    height={"1024"}
                  >
                    <ellipse
                      cx={"703"}
                      cy={"124"}
                      rx={"52"}
                      ry={"38"}
                      fill={"url(#blink-feather)"}
                    ></ellipse>
                    <ellipse
                      cx={"832"}
                      cy={"159"}
                      rx={"50"}
                      ry={"38"}
                      fill={"url(#blink-feather)"}
                    ></ellipse>
                  </mask>
                  <mask
                    id={"cat-eyelids"}
                    maskUnits={"userSpaceOnUse"}
                    x={"0"}
                    y={"0"}
                    width={"1536"}
                    height={"1024"}
                  >
                    <ellipse
                      cx={"953"}
                      cy={"419"}
                      rx={"44"}
                      ry={"40"}
                      fill={"url(#blink-feather)"}
                    ></ellipse>
                    <ellipse
                      cx={"1026"}
                      cy={"454"}
                      rx={"44"}
                      ry={"40"}
                      fill={"url(#blink-feather)"}
                    ></ellipse>
                  </mask>
                </defs>
                <image
                  className={"hero-blink hero-blink-dog"}
                  href={"/assets/hero-companions-blink.png"}
                  width={"1536"}
                  height={"1024"}
                  mask={"url(#dog-eyelids)"}
                ></image>
                <image
                  className={"hero-blink hero-blink-cat"}
                  href={"/assets/hero-companions-blink.png"}
                  width={"1536"}
                  height={"1024"}
                  mask={"url(#cat-eyelids)"}
                ></image>
              </svg>
            </div>
          </figure>
        </section>
        <section
          className={"container search-section"}
          id={"wyszukiwarka"}
          aria-label={"Wyszukiwanie zwierząt"}
        >
          <div className={"search-panel search-workbench"}>
            <div className={"search-panel-heading"}>
              <h2>{"Znajdź zwierzaka do adopcji"}</h2>
              <button
                id={"reset-search"}
                className={"text-button search-reset"}
                hidden={true}
              >
                <i data-lucide={"rotate-ccw"}></i>
                {"Wyczyść filtry"}
              </button>
            </div>
            <form id={"search-form"} className={"search-form"}>
              <select
                id={"species"}
                aria-label={"Gatunek zwierzęcia"}
                data-native-state={""}
                hidden={true}
              >
                <option defaultValue={"all"}>{"Wszystkie zwierzęta"}</option>
                <option defaultValue={"dog"}>{"Psy"}</option>
                <option defaultValue={"cat"}>{"Koty"}</option>
                <option defaultValue={"small"}>{"Małe zwierzęta"}</option>
                <option defaultValue={"bird"}>{"Ptaki"}</option>
                <option defaultValue={"other"}>{"Pozostałe"}</option>
              </select>
              <div className={"search-category-row"}>
                <nav
                  className={"category-nav"}
                  aria-label={"Kategorie zwierząt"}
                >
                  <button
                    type={"button"}
                    data-category={"all"}
                    aria-pressed={"true"}
                  >
                    <i data-lucide={"paw-print"}></i>
                    {"Wszystkie"}
                  </button>
                  <button
                    type={"button"}
                    data-category={"dog"}
                    aria-pressed={"false"}
                  >
                    <i data-lucide={"dog"}></i>
                    {"Psy"}
                  </button>
                  <button
                    type={"button"}
                    data-category={"cat"}
                    aria-pressed={"false"}
                  >
                    <i data-lucide={"cat"}></i>
                    {"Koty"}
                  </button>
                  <button
                    type={"button"}
                    data-category={"small"}
                    aria-pressed={"false"}
                  >
                    <i data-lucide={"rabbit"}></i>
                    {"Małe zwierzęta"}
                  </button>
                  <button
                    type={"button"}
                    data-category={"bird"}
                    aria-pressed={"false"}
                  >
                    <i data-lucide={"bird"}></i>
                    {"Ptaki"}
                  </button>
                  <button
                    type={"button"}
                    data-category={"other"}
                    aria-pressed={"false"}
                  >
                    <i data-lucide={"fish"}></i>
                    {"Pozostałe"}
                  </button>
                </nav>
                <a className={"guardian-link"} href={"#opiekunowie"}>
                  {"Schroniska i fundacje"}
                  <i data-lucide={"arrow-up-right"}></i>
                </a>
              </div>
              <div className={"search-controls"}>
                <label className={"refined-field location-field"}>
                  <span>{"Lokalizacja"}</span>
                  <span className={"location-control"}>
                    <i data-lucide={"map-pin"}></i>
                    <input
                      id={"location"}
                      placeholder={"Miasto lub województwo"}
                      autoComplete={"address-level2"}
                    />
                  </span>
                </label>
                <label className={"refined-field"}>
                  <span>{"Wiek"}</span>
                  <select id={"age-filter"} aria-label={"Wiek zwierzaka"}>
                    <option defaultValue={"all"}>{"Każdy wiek"}</option>
                    <option defaultValue={"young"}>{"Do 1 roku"}</option>
                    <option defaultValue={"adult"}>{"Powyżej 1 roku"}</option>
                  </select>
                </label>
                <label className={"refined-field"}>
                  <span>{"Płeć"}</span>
                  <select id={"sex-filter"} aria-label={"Płeć zwierzaka"}>
                    <option defaultValue={"all"}>{"Każda płeć"}</option>
                    <option defaultValue={"Samiec"}>{"Samiec"}</option>
                    <option defaultValue={"Samica"}>{"Samica"}</option>
                  </select>
                </label>
                <label className={"refined-field guardian-field"}>
                  <span>{"Opiekun"}</span>
                  <select id={"seller-filter"} aria-label={"Opiekun zwierzaka"}>
                    <option defaultValue={"all"}>{"Każdy opiekun"}</option>
                    <option defaultValue={"shelter"}>{"Schronisko"}</option>
                    <option defaultValue={"foundation"}>{"Fundacja"}</option>
                    <option defaultValue={"private"}>{"Osoba prywatna"}</option>
                  </select>
                </label>
                <button
                  type={"submit"}
                  className={"button button-primary search-submit"}
                >
                  <i data-lucide={"search"}></i>
                  <span>{"Szukaj"}</span>
                </button>
              </div>
            </form>
            <div
              id={"active-filters"}
              className={"active-filters"}
              aria-label={"Wybrane filtry"}
              hidden={true}
            ></div>
          </div>
        </section>
        <section
          className={"container section listings-section"}
          id={"ogloszenia"}
        >
          <div className={"section-heading"}>
            <div>
              <h2>{"Najnowsze ogłoszenia"}</h2>
              <p id={"results-summary"} aria-live={"polite"}>
                {"Zwierzęta czekające na nowy dom."}
              </p>
            </div>
            <div className={"listing-controls"}>
              <label className={"sort-label"}>
                {"Sortuj"}
                <select id={"sort"}>
                  <option defaultValue={"newest"}>{"Najnowsze"}</option>
                  <option defaultValue={"age-youngest"}>
                    {"Wiek: najmłodsze"}
                  </option>
                  <option defaultValue={"age-oldest"}>
                    {"Wiek: najstarsze"}
                  </option>
                </select>
              </label>
            </div>
          </div>
          <div id={"pet-grid"} className={"pet-grid"}></div>
          <div className={"empty-state"} id={"empty-state"} hidden={true}>
            <i className={"empty-icon"} data-lucide={"search-x"}></i>
            <h3>{"Brak pasujących ogłoszeń."}</h3>
            <p>{"Zmień lokalizację lub pozostałe filtry."}</p>
            <button className={"button button-primary"} id={"empty-reset"}>
              <i data-lucide={"rotate-ccw"}></i>
              {"Pokaż wszystkie"}
            </button>
          </div>
          <div className={"listings-bottom"}>
            <a
              className={"button button-outline"}
              id={"all-pets-link"}
              href={"/pets/"}
            >
              {"Zobacz wszystkie ogłoszenia"}
              <i data-lucide={"arrow-right"}></i>
            </a>
          </div>
        </section>
        <section className={"adoption-section"} id={"adopcja"}>
          <div className={"container adoption-layout"}>
            <img
              src={"/assets/guide-home.jpg"}
              alt={"Rodzina spacerująca z psem"}
              loading={"lazy"}
              width={"1000"}
              height={"667"}
            />
            <div>
              <p className={"section-label"}>{"Adopcja"}</p>
              <h2>
                {"Dobry dom"}
                <br />
                {"zmienia wiele."}
              </h2>
              <p>
                {
                  "Poznaj zwierzęta ze schronisk i fundacji. Zapytaj o ich historię, charakter i potrzeby — i sprawdź, czy do siebie pasujecie."
                }
              </p>
              <button
                className={"button button-primary"}
                data-adoption-filter={""}
              >
                {"Zobacz zwierzaki do adopcji"}
                <i data-lucide={"arrow-right"}></i>
              </button>
            </div>
          </div>
        </section>
        <section
          className={"container section how-section"}
          id={"jak-to-dziala"}
        >
          <div className={"section-heading"}>
            <h2>{"Jak to działa"}</h2>
            <button className={"text-button"} data-guide={"checklist"}>
              {"Przed pierwszym spotkaniem"}
              <i data-lucide={"arrow-up-right"}></i>
            </button>
          </div>
          <div className={"steps-grid"}>
            <article>
              <span className={"step-icon"} aria-hidden={"true"}>
                <i data-lucide={"search-check"}></i>
              </span>
              <h3>{"Wybierz ogłoszenie"}</h3>
              <p>
                {
                  "Sprawdź lokalizację, wiek i potrzeby zwierzaka. Zapisz interesujące ogłoszenia."
                }
              </p>
            </article>
            <article>
              <span className={"step-icon"} aria-hidden={"true"}>
                <i data-lucide={"messages-square"}></i>
              </span>
              <h3>{"Poznaj opiekuna"}</h3>
              <p>
                {
                  "Porozmawiaj, zadaj pytania i umów się na spotkanie ze zwierzakiem."
                }
              </p>
            </article>
            <article>
              <span className={"step-icon"} aria-hidden={"true"}>
                <i data-lucide={"house-plus"}></i>
              </span>
              <h3>{"Przygotuj się na zmianę"}</h3>
              <p>
                {
                  "Ustal szczegóły przekazania i przygotuj dom na nowego towarzysza."
                }
              </p>
            </article>
          </div>
        </section>
        <section
          className={"container section people-section"}
          id={"opiekunowie"}
        >
          <div className={"section-heading"}>
            <h2>{"Znajdź właściwego opiekuna"}</h2>
            <p>{"Bezpośredni kontakt. Czas na pytania."}</p>
          </div>
          <div className={"people-grid"}>
            <button data-seller={"shelter"}>
              <h3>
                <span className={"guardian-title"}>
                  <i data-lucide={"building-2"}></i>
                  <span>{"Schroniska"}</span>
                </span>
                <i data-lucide={"arrow-up-right"}></i>
              </h3>
              <p>{"Poznaj zwierzęta, które czekają na dom w schronisku."}</p>
              <span>{"Przeglądaj ogłoszenia"}</span>
            </button>
            <button data-seller={"foundation"}>
              <h3>
                <span className={"guardian-title"}>
                  <i data-lucide={"heart-handshake"}></i>
                  <span>{"Fundacje"}</span>
                </span>
                <i data-lucide={"arrow-up-right"}></i>
              </h3>
              <p>{"Znajdź podopiecznego fundacji i poznaj jego historię."}</p>
              <span>{"Znajdź zwierzaka"}</span>
            </button>
            <button data-seller={"private"}>
              <h3>
                <span className={"guardian-title"}>
                  <i data-lucide={"user-round"}></i>
                  <span>{"Prywatni opiekunowie"}</span>
                </span>
                <i data-lucide={"arrow-up-right"}></i>
              </h3>
              <p>{"Porozmawiaj z osobą, która zna jego codzienne potrzeby."}</p>
              <span>{"Zobacz ogłoszenia"}</span>
            </button>
          </div>
        </section>
        <section
          className={"container section community-section"}
          aria-label={"Pomoc zwierzętom"}
        >
          <div className={"community-grid"}>
            <article id={"pomagaj"}>
              <img
                src={"/assets/support.jpg"}
                alt={"Napełnianie miski psa"}
                loading={"lazy"}
                width={"1000"}
                height={"667"}
              />
              <div className={"community-copy"}>
                <p className={"section-label"}>{"Wsparcie"}</p>
                <h2>{"Pomóż w codziennej opiece."}</h2>
                <p>{"Sprawdź, jak wesprzeć zwierzęta i ich opiekunów."}</p>
                <a
                  className={"text-button"}
                  href={"https://rafraf.pl/website/food-donations"}
                  target={"_blank"}
                  rel={"noopener"}
                >
                  {"Zobacz możliwości pomocy"}
                  <i data-lucide={"arrow-up-right"}></i>
                </a>
              </div>
            </article>
            <article id={"zaginione"}>
              <img
                src={"/assets/lost.jpg"}
                alt={"Pies odnajdujący opiekunkę na spacerze"}
                loading={"lazy"}
                width={"1200"}
                height={"800"}
              />
              <div className={"community-copy"}>
                <p className={"section-label"}>{"Zaginione i znalezione"}</p>
                <h2>{"Pomóż wrócić do domu."}</h2>
                <p>{"Zobacz ogłoszenia w okolicy lub zgłoś zaginięcie."}</p>
                <div className={"community-links"}>
                  <a className={"text-button"} href={"/missing/"}>
                    {"Przeglądaj ogłoszenia"}
                    <i data-lucide={"arrow-up-right"}></i>
                  </a>
                  <a href={"/missing/new/"}>{"Zgłoś zaginięcie"}</a>
                </div>
              </div>
            </article>
          </div>
        </section>
        <section className={"container section guides-section"} id={"poradnik"}>
          <div className={"section-heading"}>
            <h2>{"Warto wiedzieć"}</h2>
            <p>{"Przed decyzją i po powrocie do domu."}</p>
          </div>
          <div className={"guide-grid"}>
            <button className={"guide-card"} data-guide={"home"}>
              <img
                src={"/assets/guide-home.jpg"}
                alt={"Spacer z psem w parku"}
                loading={"lazy"}
                width={"1000"}
                height={"667"}
              />
              <span>{"Przygotowanie domu"}</span>
              <h3>
                {"Nowy zwierzak w domu."}
                <br />
                {"Od czego zacząć?"}
                <i data-lucide={"arrow-up-right"}></i>
              </h3>
            </button>
            <button className={"guide-card"} data-guide={"adoption"}>
              <img
                src={"/assets/pet-reksio.jpg"}
                alt={"Beagle podczas spaceru"}
                loading={"lazy"}
                width={"850"}
                height={"638"}
              />
              <span>{"Pierwsze spotkanie"}</span>
              <h3>
                {"O co zapytać"}
                <br />
                {"opiekuna zwierzaka?"}
                <i data-lucide={"arrow-up-right"}></i>
              </h3>
            </button>
            <button className={"guide-card"} data-guide={"cat"}>
              <img
                src={"/assets/pet-kicia.jpg"}
                alt={"Rudy kot w domowym otoczeniu"}
                loading={"lazy"}
                width={"850"}
                height={"638"}
              />
              <span>{"Życie z kotem"}</span>
              <h3>
                {"Spokojny początek."}
                <br />
                {"Pierwsze dni razem."}
                <i data-lucide={"arrow-up-right"}></i>
              </h3>
            </button>
          </div>
        </section>
        <section className={"container section faq-section"} id={"faq"}>
          <div className={"faq-layout"}>
            <div>
              <h2>{"Pytania i odpowiedzi"}</h2>
              <p>{"Najważniejsze informacje w jednym miejscu."}</p>
            </div>
            <div className={"faq-list"}>
              <details>
                <summary>
                  {"Jak znaleźć odpowiedniego zwierzaka?"}
                  <i data-lucide={"plus"}></i>
                </summary>
                <p>
                  {
                    "Wybierz gatunek i lokalizację. Możesz też określić wiek i płeć zwierzaka. Sprawdź charakter i potrzeby zwierzaka, a następnie porozmawiaj z opiekunem."
                  }
                </p>
              </details>
              <details>
                <summary>
                  {"Jak wygląda proces adopcji?"}
                  <i data-lucide={"plus"}></i>
                </summary>
                <p>
                  {
                    "Poznaj zwierzaka i porozmawiaj z jego opiekunem. Ustalcie możliwość spotkania, potrzeby zwierzęcia oraz warunki adopcji. Schronisko, fundacja lub prywatny opiekun wyjaśni kolejne kroki i potrzebne dokumenty."
                  }
                </p>
              </details>
              <details>
                <summary>
                  {"Jak dodać ogłoszenie?"}
                  <i data-lucide={"plus"}></i>
                </summary>
                <p>
                  {
                    "Wybierz „Dodaj ogłoszenie”, dodaj zdjęcie i opisz zwierzaka. W tym podglądzie formularz zapisuje szkic na Twoim urządzeniu. Nie publikuje ogłoszenia."
                  }
                </p>
              </details>
              <details>
                <summary>
                  {"Co zrobić, gdy zwierzak zaginął?"}
                  <i data-lucide={"plus"}></i>
                </summary>
                <p>
                  {
                    "Przygotuj aktualne zdjęcie, miejsce i datę zaginięcia oraz opis cech szczególnych. Link „Zgłoś zaginięcie” prowadzi do formularza na RafRaf."
                  }
                </p>
              </details>
            </div>
          </div>
        </section>
        <section className={"container seller-cta"}>
          <div>
            <h2>{"Szukasz domu dla zwierzaka?"}</h2>
            <p>{"Dodaj zdjęcia, opis i najważniejsze informacje."}</p>
          </div>
          <button className={"button button-primary"} data-add={""}>
            {"Dodaj ogłoszenie"}
            <i data-lucide={"plus"}></i>
          </button>
        </section>
      </main>
      <SiteFooter />
      <nav className={"mobile-bottom-nav"} aria-label={"Skróty"}>
        <a href={"/pets/"}>
          <i data-lucide={"paw-print"}></i>
          {"Adoptuj"}
        </a>
        <a href={"/missing/"}>
          <i data-lucide={"search"}></i>
          {"Zaginione"}
        </a>
        <a href={"/saved/"}>
          <i data-lucide={"heart"}></i>
          {"Zapisane"}
        </a>
        <a href={"/dashboard/"}>
          <i data-lucide={"user-round"}></i>
          {"Konto"}
        </a>
      </nav>
      <dialog id={"modal"} className={"modal"}>
        <div className={"modal-top"}>
          <span className={"modal-brand"}>{"rafraf."}</span>
          <button
            className={"icon-button"}
            id={"modal-close"}
            aria-label={"Zamknij okno"}
          >
            <i data-lucide={"x"}></i>
          </button>
        </div>
        <div id={"modal-content"}></div>
      </dialog>
      <div className={"toast"} id={"toast"} role={"status"} hidden={true}></div>
    </>
  );
}
