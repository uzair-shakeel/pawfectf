import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function MissingNew() {
  return (
    <>
      <a className={"skip-link"} href={"/missing/new/#main"}>
        {"Przejdź do treści"}
      </a>
      <SiteHeader />
      <main id={"main"} className={"community-main container report-page"}>
        <section className={"community-heading"}>
          <nav className={"catalog-breadcrumb"} aria-label={"Okruszki"}>
            <a href={"/"}>{"Strona główna"}</a>
            <i data-lucide={"chevron-right"}></i>
            <span aria-current={"page"}>{"Nowe zgłoszenie"}</span>
          </nav>
          <span className={"page-eyebrow"}>
            <i data-lucide={"map-pin"}></i>
            {"Zaginione i znalezione"}
          </span>
          <h1>{"Każdy szczegół pomaga."}</h1>
          <p>
            {"Zbierz najważniejsze informacje o zwierzaku w jednym zgłoszeniu."}
          </p>
        </section>
        <div className={"report-layout"}>
          <form
            id={"report-form"}
            className={"community-form report-form"}
            noValidate={true}
          >
            <fieldset className={"report-type"}>
              <legend>{"Co chcesz zgłosić?"}</legend>
              <label>
                <input
                  type={"radio"}
                  name={"report-type"}
                  defaultValue={"missing"}
                  defaultChecked={true}
                />
                <i data-lucide={"search"}></i>
                {"Zaginięcie"}
              </label>
              <label>
                <input
                  type={"radio"}
                  name={"report-type"}
                  defaultValue={"found"}
                />
                <i data-lucide={"map-pin-check"}></i>
                {"Znalezienie"}
              </label>
            </fieldset>
            <div className={"field-row"}>
              <div className={"community-field"}>
                <label htmlFor={"report-species"}>{"Zwierzę"}</label>
                <select
                  id={"report-species"}
                  name={"report-species"}
                  aria-label={"Zwierzę"}
                >
                  <option defaultValue={"dog"}>{"Pies"}</option>
                  <option defaultValue={"cat"}>{"Kot"}</option>
                  <option defaultValue={"other"}>{"Inne"}</option>
                </select>
              </div>
              <div className={"community-field"}>
                <label htmlFor={"report-name"}>
                  {"Imię zwierzaka (opcjonalnie)"}
                </label>
                <input
                  id={"report-name"}
                  name={"report-name"}
                  type={"text"}
                  placeholder={"Jeśli znasz"}
                  maxLength={60}
                />
              </div>
            </div>
            <div className={"field-row"}>
              <div className={"community-field"}>
                <label htmlFor={"report-city"}>{"Miasto / miejscowość"}</label>
                <input
                  id={"report-city"}
                  name={"report-city"}
                  type={"text"}
                  placeholder={"Np. Kraków"}
                  required={true}
                  maxLength={80}
                  autoComplete={"address-level2"}
                />
              </div>
              <div className={"community-field"}>
                <label htmlFor={"report-region"}>{"Województwo"}</label>
                <select
                  id={"report-region"}
                  name={"report-region"}
                  aria-label={"Województwo"}
                >
                  <option defaultValue={""}>{"Wybierz województwo"}</option>
                  <option defaultValue={"dolnośląskie"}>
                    {"dolnośląskie"}
                  </option>
                  <option defaultValue={"kujawsko-pomorskie"}>
                    {"kujawsko-pomorskie"}
                  </option>
                  <option defaultValue={"lubelskie"}>{"lubelskie"}</option>
                  <option defaultValue={"lubuskie"}>{"lubuskie"}</option>
                  <option defaultValue={"łódzkie"}>{"łódzkie"}</option>
                  <option defaultValue={"małopolskie"}>{"małopolskie"}</option>
                  <option defaultValue={"mazowieckie"}>{"mazowieckie"}</option>
                  <option defaultValue={"opolskie"}>{"opolskie"}</option>
                  <option defaultValue={"podkarpackie"}>
                    {"podkarpackie"}
                  </option>
                  <option defaultValue={"podlaskie"}>{"podlaskie"}</option>
                  <option defaultValue={"pomorskie"}>{"pomorskie"}</option>
                  <option defaultValue={"śląskie"}>{"śląskie"}</option>
                  <option defaultValue={"świętokrzyskie"}>
                    {"świętokrzyskie"}
                  </option>
                  <option defaultValue={"warmińsko-mazurskie"}>
                    {"warmińsko-mazurskie"}
                  </option>
                  <option defaultValue={"wielkopolskie"}>
                    {"wielkopolskie"}
                  </option>
                  <option defaultValue={"zachodniopomorskie"}>
                    {"zachodniopomorskie"}
                  </option>
                </select>
              </div>
            </div>
            <div className={"field-row"}>
              <div className={"community-field"}>
                <label htmlFor={"report-area"}>{"Okolica (opcjonalnie)"}</label>
                <input
                  id={"report-area"}
                  name={"report-area"}
                  type={"text"}
                  placeholder={"Dzielnica, ulica lub park"}
                  maxLength={120}
                />
              </div>
              <div className={"community-field"}>
                <label htmlFor={"report-date"}>{"Data zdarzenia"}</label>
                <input
                  id={"report-date"}
                  name={"report-date"}
                  type={"date"}
                  placeholder={""}
                  required={true}
                />
              </div>
            </div>
            <div className={"community-field"}>
              <label htmlFor={"report-description"}>
                {"Opis i znaki szczególne"}
              </label>
              <textarea
                id={"report-description"}
                name={"report-description"}
                required={true}
                minLength={15}
                maxLength={3000}
                rows={5}
                placeholder={"Umaszczenie, obroża, okoliczności spotkania…"}
              ></textarea>
            </div>
            <div className={"field-row"}>
              <div className={"community-field"}>
                <label htmlFor={"report-email"}>{"Kontakt e-mail"}</label>
                <input
                  id={"report-email"}
                  name={"report-email"}
                  type={"email"}
                  placeholder={"twoj@email.pl"}
                  autoComplete={"email"}
                  maxLength={254}
                />
              </div>
              <div className={"community-field"}>
                <label htmlFor={"report-phone"}>{"Telefon"}</label>
                <input
                  id={"report-phone"}
                  name={"report-phone"}
                  type={"tel"}
                  placeholder={"Numer telefonu"}
                  autoComplete={"tel"}
                  maxLength={30}
                />
              </div>
            </div>
            <p className={"field-note"}>
              {"Podaj przynajmniej jeden sposób kontaktu."}
            </p>
            <div className={"community-field"}>
              <label htmlFor={"report-photo"}>{"Zdjęcie zwierzaka"}</label>
              <label className={"photo-upload"} htmlFor={"report-photo"}>
                <i data-lucide={"image-plus"}></i>
                <span>
                  <strong>{"Dodaj wyraźne zdjęcie"}</strong>
                  <small>{"JPG, PNG lub WebP · do 2 MB"}</small>
                </span>
                <input
                  id={"report-photo"}
                  name={"report-photo"}
                  type={"file"}
                  accept={"image/jpeg,image/png,image/webp"}
                />
              </label>
              <div
                className={"report-photo-preview"}
                id={"report-photo-preview"}
                hidden={true}
              >
                <img id={"report-photo-image"} alt={"Zdjęcie do zgłoszenia"} />
                <button
                  className={"icon-button"}
                  type={"button"}
                  id={"report-remove-photo"}
                  aria-label={"Usuń zdjęcie"}
                >
                  <i data-lucide={"x"}></i>
                </button>
              </div>
            </div>
            <p
              className={"form-error"}
              id={"report-error"}
              role={"alert"}
              hidden={true}
            ></p>
            <div className={"form-bottom"}>
              <button className={"button button-primary"} type={"submit"}>
                <i data-lucide={"bookmark-check"}></i>
                {"Zapisz szkic"}
              </button>
              <a className={"text-button"} href={"/missing/"}>
                {"Wróć do zgłoszeń"}
              </a>
            </div>
            <p className={"field-note"}>
              {"Szkic zostanie zapisany na tym urządzeniu."}
            </p>
          </form>
          <aside className={"report-aside"}>
            <div className={"report-tip"}>
              <i data-lucide={"notebook-pen"}></i>
              <h2>{"Najpierw najważniejsze."}</h2>
              <p>
                {
                  "Opisz wygląd zwierzaka, dokładne miejsce i datę. Wyraźne zdjęcie ułatwi rozpoznanie."
                }
              </p>
              <div className={"report-tip-item"}>
                <i data-lucide={"map-pin"}></i>
                {"Miasto i województwo"}
              </div>
              <div className={"report-tip-item"}>
                <i data-lucide={"calendar-days"}></i>
                {"Data zaginięcia lub znalezienia"}
              </div>
              <div className={"report-tip-item"}>
                <i data-lucide={"phone"}></i>
                {"Sposób kontaktu"}
              </div>
            </div>
            <a className={"text-button"} href={"/contact/"}>
              {"Masz pytanie? Napisz do nas"}
              <i data-lucide={"arrow-up-right"}></i>
            </a>
          </aside>
        </div>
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
