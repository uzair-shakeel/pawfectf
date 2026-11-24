import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function Contact() {
  return (
    <>
      <a className={"skip-link"} href={"/contact/#main"}>
        {"Przejdź do treści"}
      </a>
      <SiteHeader />
      <main id={"main"} className={"community-main container contact-page"}>
        <section className={"contact-layout"}>
          <div className={"contact-copy"}>
            <span className={"page-eyebrow"}>
              <i data-lucide={"messages-square"}></i>
              {"Kontakt"}
            </span>
            <h1>{"Porozmawiajmy."}</h1>
            <p>
              {
                "Masz pytanie, pomysł albo potrzebujesz pomocy z ogłoszeniem? Napisz do nas."
              }
            </p>
            <a className={"contact-email"} href={"mailto:support@rafraf.pl"}>
              <span>
                <i data-lucide={"mail"}></i>
                {"Napisz do zespołu RafRaf"}
              </span>
              <strong>{"support@rafraf.pl"}</strong>
              <i data-lucide={"arrow-up-right"}></i>
            </a>
            <div className={"contact-shortcuts"}>
              <h2>{"Możemy też pomóc tutaj"}</h2>
              <a href={"/pets/"}>
                <i data-lucide={"paw-print"}></i>
                <span>
                  <strong>{"Chcę adoptować"}</strong>
                  <small>{"Poznaj zwierzęta i ich opiekunów."}</small>
                </span>
                <i data-lucide={"arrow-up-right"}></i>
              </a>
              <a href={"/missing/"}>
                <i data-lucide={"map-pin"}></i>
                <span>
                  <strong>{"Szukam zwierzaka"}</strong>
                  <small>{"Zaginione i znalezione w Twojej okolicy."}</small>
                </span>
                <i data-lucide={"arrow-up-right"}></i>
              </a>
              <a href={"/#faq"}>
                <i data-lucide={"messages-square"}></i>
                <span>
                  <strong>{"Mam pytanie"}</strong>
                  <small>{"Sprawdź odpowiedzi na stronie głównej."}</small>
                </span>
                <i data-lucide={"arrow-up-right"}></i>
              </a>
            </div>
          </div>
          <div className={"contact-form-panel"}>
            <div className={"form-heading"}>
              <h2>{"W czym możemy pomóc?"}</h2>
              <p>
                {
                  "Opisz swoją sprawę. Jeśli dotyczy ogłoszenia, dodaj jego link."
                }
              </p>
            </div>
            <form
              id={"contact-form"}
              className={"community-form"}
              noValidate={true}
            >
              <div className={"field-row"}>
                <div className={"community-field"}>
                  <label htmlFor={"contact-name"}>{"Twoje imię"}</label>
                  <input
                    id={"contact-name"}
                    name={"contact-name"}
                    type={"text"}
                    placeholder={"Jak się do Ciebie zwracać?"}
                    required={true}
                    maxLength={80}
                    autoComplete={"given-name"}
                  />
                </div>
                <div className={"community-field"}>
                  <label htmlFor={"contact-email"}>{"Adres e-mail"}</label>
                  <input
                    id={"contact-email"}
                    name={"contact-email"}
                    type={"email"}
                    placeholder={"twoj@email.pl"}
                    required={true}
                    maxLength={254}
                    autoComplete={"email"}
                  />
                </div>
              </div>
              <div className={"community-field"}>
                <label htmlFor={"contact-topic"}>{"Temat wiadomości"}</label>
                <select
                  id={"contact-topic"}
                  name={"contact-topic"}
                  aria-label={"Temat wiadomości"}
                >
                  <option defaultValue={"general"}>{"Pytanie ogólne"}</option>
                  <option defaultValue={"adoption"}>
                    {"Adopcja i ogłoszenia"}
                  </option>
                  <option defaultValue={"missing"}>
                    {"Zaginione lub znalezione zwierzę"}
                  </option>
                  <option defaultValue={"technical"}>
                    {"Problem techniczny"}
                  </option>
                  <option defaultValue={"partnership"}>{"Współpraca"}</option>
                </select>
              </div>
              <div className={"community-field"}>
                <label htmlFor={"contact-message"}>{"Wiadomość"}</label>
                <textarea
                  id={"contact-message"}
                  name={"contact-message"}
                  required={true}
                  minLength={10}
                  maxLength={5000}
                  rows={6}
                  placeholder={"Napisz, w czym możemy pomóc…"}
                  aria-describedby={"contact-length"}
                ></textarea>
                <span className={"field-meta"} id={"contact-length"}>
                  {"0 / 5000"}
                </span>
              </div>
              <p
                className={"form-error"}
                id={"contact-error"}
                role={"alert"}
                hidden={true}
              ></p>
              <div className={"contact-submit"}>
                <button type={"submit"} className={"button button-primary"}>
                  {"Przygotuj wiadomość"}
                  <i data-lucide={"arrow-right"}></i>
                </button>
                <p>{"Wiadomość wyślesz ze swojej skrzynki e-mail."}</p>
              </div>
              <div
                className={"email-ready"}
                id={"email-ready"}
                role={"status"}
                tabIndex={-1}
                hidden={true}
              >
                <div>
                  <i data-lucide={"mail-check"}></i>
                  <h3>{"Wiadomość gotowa do wysłania."}</h3>
                </div>
                <p>
                  {"Otwórz ją w swojej poczcie i wyślij do zespołu RafRaf."}
                </p>
                <a
                  className={"button button-primary"}
                  id={"email-compose"}
                  href={"mailto:support@rafraf.pl"}
                >
                  {"Otwórz w poczcie"}
                  <i data-lucide={"arrow-up-right"}></i>
                </a>
                <button
                  type={"button"}
                  className={"text-button"}
                  id={"copy-contact"}
                >
                  {"Kopiuj treść"}
                  <i data-lucide={"copy"}></i>
                </button>
              </div>
            </form>
          </div>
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
