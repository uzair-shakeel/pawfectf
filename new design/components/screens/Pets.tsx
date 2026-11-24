import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function Pets() {
  return (
    <>
      <a className={"skip-link"} href={"/pets/#main"}>
        {"Przejdź do treści"}
      </a>
      <SiteHeader />
      <main id={"main"}>
        <section className={"container catalog-heading"}>
          <h1>{"Poznaj swojego nowego przyjaciela."}</h1>
          <p>
            {
              "Psy, koty i inne zwierzęta czekające na dom. Znajdź towarzysza, którego potrzeby pasują do Twojej codzienności."
            }
          </p>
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
                <a className={"guardian-link"} href={"/#opiekunowie"}>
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
              <h2>{"Wszystkie ogłoszenia"}</h2>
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
        <a href={"/pets/"} aria-current={"page"}>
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
