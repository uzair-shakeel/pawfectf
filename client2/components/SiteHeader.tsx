import { headers } from "next/headers";
import { getUser } from "@/lib/server/backend";

export async function SiteHeader() {
  const h = await headers();
  const path = h.get("x-rafraf-path") || "/";
  const user = await getUser(
    new Request("http://rafraf.local", {
      headers: { cookie: h.get("cookie") || "" },
    }),
  );
  const name: string = user ? JSON.parse(user.profile).name || "" : "";
  return (
    <header className={"site-header"}>
      <div className={"container header-inner"}>
        <a className={"brand"} href={"/"} aria-label={"RafRaf — strona główna"}>
          {"rafraf"}
          <span>{"."}</span>
        </a>
        <nav className={"desktop-nav"} aria-label={"Nawigacja główna"}>
          <a
            href={"/pets/"}
            aria-current={path.startsWith("/pets") ? "page" : undefined}
          >
            {"Adoptuj"}
          </a>
          <a
            href={"/reports/"}
            aria-current={
              path.startsWith("/reports") ||
              path.startsWith("/missing") ||
              path.startsWith("/found")
                ? "page"
                : undefined
            }
          >
            {"Zaginione"}
          </a>
          <a
            href={"/saved/"}
            aria-current={path.startsWith("/saved") ? "page" : undefined}
          >
            {"Zapisane"}
          </a>
          <a href={"/#faq"}>{"FAQ"}</a>
          <a
            href={"/contact/"}
            aria-current={path.startsWith("/contact") ? "page" : undefined}
          >
            {"Kontakt"}
          </a>
        </nav>
        <div className={"header-actions"}>
          <div className={"header-tools"}>
            <a
              className={"icon-button favorites-trigger"}
              href={"/saved/"}
              aria-current={path.startsWith("/saved") ? "page" : undefined}
              aria-label={"Zapisane ogłoszenia"}
              title={"Zapisane"}
            >
              <i data-lucide={"heart"}></i>
              <span className={"favorite-count"} hidden={true}>
                {"0"}
              </span>
            </a>
            <button
              className={"icon-button theme-toggle"}
              id={"theme-toggle"}
              aria-label={"Włącz tryb ciemny"}
              title={"Włącz tryb ciemny"}
            >
              <i data-lucide={"moon"}></i>
            </button>
            <div className={"appearance-control"}>
              <button
                className={"icon-button appearance-trigger"}
                id={"appearance-trigger"}
                aria-label={"Ustawienia wyglądu"}
                aria-expanded={"false"}
                aria-controls={"appearance-panel"}
                title={"Kolory i wygląd"}
              >
                <i data-lucide={"palette"}></i>
              </button>
              <div
                className={"appearance-panel"}
                id={"appearance-panel"}
                hidden={true}
              >
                <div className={"appearance-panel-title"}>
                  <span>{"Wygląd strony"}</span>
                  <button
                    className={"icon-button"}
                    id={"appearance-close"}
                    aria-label={"Zamknij ustawienia wyglądu"}
                  >
                    <i data-lucide={"x"}></i>
                  </button>
                </div>
                <p className={"appearance-label"}>{"Kolory natury"}</p>
                <div
                  className={"palette-picker"}
                  role={"group"}
                  aria-label={"Paleta kolorów"}
                >
                  <button data-palette-option={"coconut"} aria-pressed={"true"}>
                    <span className={"palette-dot coconut"}></span>
                    <span>
                      {"Kokos"}
                      <small>{"Krem i ciepły brąz"}</small>
                    </span>
                    <i data-lucide={"check"}></i>
                  </button>
                  <button data-palette-option={"coast"} aria-pressed={"false"}>
                    <span className={"palette-dot coast"}></span>
                    <span>
                      {"Wybrzeże"}
                      <small>{"Piasek i głęboki turkus"}</small>
                    </span>
                    <i data-lucide={"check"}></i>
                  </button>
                  <button data-palette-option={"forest"} aria-pressed={"false"}>
                    <span className={"palette-dot forest"}></span>
                    <span>
                      {"Las"}
                      <small>{"Jasny kamień i mech"}</small>
                    </span>
                    <i data-lucide={"check"}></i>
                  </button>
                </div>
                <p className={"appearance-label"}>{"Tryb wyświetlania"}</p>
                <div
                  className={"mode-picker"}
                  role={"group"}
                  aria-label={"Tryb wyświetlania"}
                >
                  <button
                    data-mode-option={"light"}
                    aria-label={"Tryb jasny"}
                    aria-pressed={"true"}
                  >
                    <i data-lucide={"sun"}></i>
                    <span>{"Jasny"}</span>
                  </button>
                  <button
                    data-mode-option={"dark"}
                    aria-label={"Tryb ciemny"}
                    aria-pressed={"false"}
                  >
                    <i data-lucide={"moon"}></i>
                    <span>{"Ciemny"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
          <button
            className={name ? "account-button is-signed-in" : "account-button"}
            data-account={""}
            title={name || "Moje konto"}
            aria-label={name ? name + " — moje konto" : "Moje konto"}
          >
            <i data-lucide={"circle-user-round"}></i>
            <span translate={name ? "no" : "yes"}>{name || "Moje konto"}</span>
          </button>
          <button className={"button button-primary add-button"} data-add={""}>
            <i data-lucide={"plus"}></i>
            <span>{"Dodaj ogłoszenie"}</span>
          </button>
          <button
            id={"menu-button"}
            className={"icon-button mobile-menu-button"}
            aria-label={"Otwórz menu"}
            aria-expanded={"false"}
            aria-controls={"mobile-menu"}
          >
            <i data-lucide={"menu"} className={"menu-open-icon"}></i>
            <i data-lucide={"x"} className={"menu-close-icon"}></i>
          </button>
        </div>
      </div>
      <nav
        id={"mobile-menu"}
        className={"mobile-menu"}
        aria-label={"Nawigacja mobilna"}
        hidden={true}
      >
        <div className={"mobile-menu-links"}>
          <a
            href={"/pets/"}
            aria-current={path.startsWith("/pets") ? "page" : undefined}
          >
            <i data-lucide={"paw-print"}></i>
            <span>{"Adoptuj"}</span>
            <i data-lucide={"chevron-right"}></i>
          </a>
          <a
            href={"/reports/"}
            aria-current={
              path.startsWith("/reports") ||
              path.startsWith("/missing") ||
              path.startsWith("/found")
                ? "page"
                : undefined
            }
          >
            <i data-lucide={"search"}></i>
            <span>{"Zaginione"}</span>
            <i data-lucide={"chevron-right"}></i>
          </a>
          <a href={"/found/"}>
            <i data-lucide={"map-pin"}></i>
            <span>{"Znalezione"}</span>
            <i data-lucide={"chevron-right"}></i>
          </a>
          <a
            href={"/saved/"}
            aria-current={path.startsWith("/saved") ? "page" : undefined}
          >
            <i data-lucide={"heart"}></i>
            <span>{"Zapisane"}</span>
            <i data-lucide={"chevron-right"}></i>
          </a>
          <a href={"/#faq"}>
            <i data-lucide={"circle-help"}></i>
            <span>{"Pytania i odpowiedzi"}</span>
            <i data-lucide={"chevron-right"}></i>
          </a>
          <a
            href={"/contact/"}
            aria-current={path.startsWith("/contact") ? "page" : undefined}
          >
            <i data-lucide={"mail"}></i>
            <span>{"Kontakt"}</span>
            <i data-lucide={"chevron-right"}></i>
          </a>
        </div>
        <div className={"mobile-menu-footer"}>
          <a className={"mobile-account"} href={"/dashboard/"}>
            <i data-lucide={"circle-user-round"}></i>
            <span translate={name ? "no" : "yes"}>{name || "Moje konto"}</span>
            <i data-lucide={"arrow-up-right"}></i>
          </a>
          <button className={"button button-primary"} data-add={""}>
            <span>{"Dodaj ogłoszenie"}</span>
            <i data-lucide={"plus"}></i>
          </button>
        </div>
      </nav>
    </header>
  );
}
