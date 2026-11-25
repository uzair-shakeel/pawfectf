import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function Missing() {
  return (
    <>
      <a className={"skip-link"} href={"/missing/#main"}>
        {"Przejdź do treści"}
      </a>
      <SiteHeader />
      <main id={"main"} className={"community-main container missing-page"}>
        <section className={"community-heading"}>
          <div className={"missing-hero"}>
            <div>
              <span className={"page-eyebrow"}>
                <i data-lucide={"map-pin"}></i>
                {"Zaginione i znalezione"}
              </span>
              <h1>
                {"Pomóż im "}
                <br />
                {"wrócić do domu."}
              </h1>
              <p>
                {
                  "Szukasz swojego zwierzaka albo spotkałeś go bez opiekuna? Każda informacja ma znaczenie."
                }
              </p>
              <div className={"page-actions"}>
                <a
                  className={"button button-primary"}
                  href={"/missing/new/?type=missing"}
                >
                  <i data-lucide={"plus"}></i>
                  {"Zgłoś zaginięcie"}
                </a>
                <a className={"text-button"} href={"/missing/new/?type=found"}>
                  {"Znalazłem zwierzaka"}
                  <i data-lucide={"arrow-up-right"}></i>
                </a>
              </div>
            </div>
            <figure className={"missing-photo"}>
              <img
                src={"/assets/lost.jpg"}
                alt={"Pies biegnący do swojej opiekunki w parku"}
                width={"1200"}
                height={"800"}
                fetchPriority={"high"}
              />
              <figcaption>
                <i data-lucide={"heart-handshake"}></i>
                {"Najlepszy kierunek? Z powrotem do domu."}
              </figcaption>
            </figure>
          </div>
        </section>
        <section
          className={"missing-board"}
          aria-labelledby={"missing-board-title"}
        >
          <div className={"board-heading"}>
            <h2 id={"missing-board-title"}>{"Zaginione zwierzęta"}</h2>
            <nav className={"page-tabs"} aria-label={"Rodzaj zgłoszenia"}>
              <a href={"/reports/"}>
                <i data-lucide={"layout-grid"}></i>
                {"Wszystkie"}
              </a>
              <a href={"/missing/"} aria-current={"page"}>
                <i data-lucide={"search"}></i>
                {"Zaginione"}
              </a>
              <a href={"/found/"}>
                <i data-lucide={"map-pin"}></i>
                {"Znalezione"}
              </a>
            </nav>
          </div>
          <form id={"missing-filter"} className={"missing-filters"}>
            <div className={"community-field"}>
              <label htmlFor={"missing-location"}>
                {"Miasto lub województwo"}
              </label>
              <div className={"input-with-icon"}>
                <i data-lucide={"map-pin"}></i>
                <input
                  id={"missing-location"}
                  name={"location"}
                  placeholder={"Gdzie szukasz?"}
                  autoComplete={"address-level2"}
                />
              </div>
            </div>
            <div className={"community-field"}>
              <label htmlFor={"missing-species"}>{"Zwierzę"}</label>
              <select
                id={"missing-species"}
                name={"missing-species"}
                aria-label={"Zwierzę"}
              >
                <option value={"all"}>{"Wszystkie zwierzęta"}</option>
                <option value={"dog"}>{"Pies"}</option>
                <option value={"cat"}>{"Kot"}</option>
                <option value={"other"}>{"Inne"}</option>
              </select>
            </div>
            <button className={"button button-primary"} type={"submit"}>
              <i data-lucide={"search"}></i>
              {"Szukaj"}
            </button>
            <button
              className={"icon-button filter-reset"}
              id={"missing-reset"}
              type={"button"}
              aria-label={"Wyczyść filtry"}
              hidden={true}
            >
              <i data-lucide={"rotate-ccw"}></i>
            </button>
          </form>
          <div
            id={"report-grid"}
            className={"pet-grid report-grid"}
            aria-label={"Zgłoszenia"}
          ></div>
          <div className={"community-empty missing-empty"} id={"missing-empty"}>
            <div className={"empty-symbol"} aria-hidden={"true"}>
              <i data-lucide={"file-search"}></i>
            </div>
            <h2>{"Brak zgłoszeń do wyświetlenia."}</h2>
            <p id={"missing-empty-text"}>
              {"Sprawdź też drugą zakładkę lub przygotuj własne zgłoszenie."}
            </p>
            <a className={"text-button"} href={"/found/"}>
              {"Sprawdź znalezione zwierzęta"}
              <i data-lucide={"arrow-right"}></i>
            </a>
          </div>
        </section>
        <section className={"report-drafts"} id={"report-drafts"} hidden={true}>
          <div className={"section-heading"}>
            <div>
              <h2>{"Twoje szkice zgłoszeń"}</h2>
              <p>{"Zapisane na tym urządzeniu. Jeszcze nieopublikowane."}</p>
            </div>
          </div>
          <div id={"report-draft-grid"} className={"report-draft-grid"}></div>
        </section>
      </main>
      <SiteFooter />
      <nav className={"mobile-bottom-nav"} aria-label={"Skróty"}>
        <a href={"/pets/"}>
          <i data-lucide={"paw-print"}></i>
          {"Adoptuj"}
        </a>
        <a href={"/missing/"} aria-current={"page"}>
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
