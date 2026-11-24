import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function Saved() {
  return (
    <>
      <a className={"skip-link"} href={"/saved/#main"}>
        {"Przejdź do treści"}
      </a>
      <SiteHeader />
      <main id={"main"} className={"community-main container saved-page"}>
        <section className={"community-heading"}>
          <div className={"page-heading-row"}>
            <div>
              <span className={"page-eyebrow"}>
                <i data-lucide={"heart"}></i>
                {"Twoja lista"}
              </span>
              <h1>
                {"Blisko serca."}
                <br />
                {"Zawsze pod ręką."}
              </h1>
              <p>
                {
                  "Zapisane zwierzaki w jednym miejscu. Wróć do tych, których chcesz poznać bliżej."
                }
              </p>
            </div>
            <a className={"text-button"} href={"/pets/"}>
              {"Przeglądaj zwierzaki"}
              <i data-lucide={"arrow-up-right"}></i>
            </a>
          </div>
        </section>
        <section className={"saved-listing"} aria-label={"Zapisane zwierzęta"}>
          <div className={"listing-toolbar"}>
            <div
              className={"segmented-controls"}
              role={"group"}
              aria-label={"Gatunek zapisanych zwierząt"}
            >
              <button data-saved-species={"all"} aria-pressed={"true"}>
                {"Wszystkie "}
                <span id={"saved-count"}>{"0"}</span>
              </button>
              <button data-saved-species={"dog"} aria-pressed={"false"}>
                {"Psy"}
              </button>
              <button data-saved-species={"cat"} aria-pressed={"false"}>
                {"Koty"}
              </button>
            </div>
            <div className={"saved-sort"}>
              <div className={"community-field"}>
                <label htmlFor={"saved-sort"}>{"Sortuj"}</label>
                <select
                  id={"saved-sort"}
                  name={"saved-sort"}
                  aria-label={"Sortuj"}
                >
                  <option defaultValue={"recent"}>{"Ostatnio zapisane"}</option>
                  <option defaultValue={"name"}>{"Imię: A–Z"}</option>
                  <option defaultValue={"age"}>{"Wiek: najmłodsze"}</option>
                </select>
              </div>
            </div>
          </div>
          <div id={"saved-grid"} className={"pet-grid"}></div>
          <div className={"community-empty saved-empty"} id={"saved-empty"}>
            <div className={"empty-symbol"}>
              <i data-lucide={"heart"}></i>
            </div>
            <h2>{"Tu czekają Twoje ulubione."}</h2>
            <p>
              {
                "Kliknij serduszko przy ogłoszeniu, a znajdziesz je tutaj. Daj sobie czas na dobrą decyzję."
              }
            </p>
            <a className={"button button-primary"} href={"/pets/"}>
              {"Znajdź swojego przyjaciela"}
              <i data-lucide={"arrow-right"}></i>
            </a>
          </div>
          <div
            className={"community-empty"}
            id={"saved-filter-empty"}
            hidden={true}
          >
            <div className={"empty-symbol"} aria-hidden={"true"}>
              <i data-lucide={"search-x"}></i>
            </div>
            <h2>{"Nie masz jeszcze takich zapisanych zwierzaków."}</h2>
            <button className={"text-button"} data-saved-species={"all"}>
              {"Pokaż wszystkie zapisane"}
              <i data-lucide={"arrow-right"}></i>
            </button>
          </div>
        </section>
        <section className={"saved-suggestion"} id={"saved-suggestions"}>
          <div className={"section-heading"}>
            <div>
              <h2>{"Może właśnie tutaj?"}</h2>
              <p>{"Poznaj zwierzęta, które czekają na dom."}</p>
            </div>
            <a className={"text-button"} href={"/pets/"}>
              {"Wszystkie zwierzaki"}
              <i data-lucide={"arrow-up-right"}></i>
            </a>
          </div>
          <div id={"saved-recommendations"} className={"pet-grid"}></div>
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
        <a href={"/saved/"} aria-current={"page"}>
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
