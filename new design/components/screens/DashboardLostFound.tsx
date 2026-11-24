export default function DashboardLostFound() {
  return (
    <>
      <a className={"dash-skip"} href={"/dashboard/lost-found/#dashboard-main"}>
        {"Przejdź do treści"}
      </a>
      <button
        id={"sidebar-backdrop"}
        className={"sidebar-backdrop"}
        aria-label={"Zamknij menu"}
        hidden={true}
      ></button>
      <aside className={"dash-sidebar"} id={"dashboard-sidebar"}>
        <button
          className={"icon-btn sidebar-close"}
          id={"sidebar-close"}
          aria-label={"Zamknij menu panelu"}
        >
          <i data-lucide={"x"}></i>
        </button>
        <a className={"dash-brand"} href={"/"}>
          {"rafraf"}
          <span>{"."}</span>
        </a>
        <a
          className={"workspace-name"}
          href={"/dashboard/profile/"}
          aria-label={"Przejdź do swojego profilu"}
        >
          <span className={"avatar"} id={"sidebar-avatar"}>
            <i data-lucide={"user-round"}></i>
          </span>
          <span className={"workspace-copy"}>
            <strong id={"sidebar-name"}>{"Twój profil"}</strong>
            <small id={"sidebar-meta"}>{"Uzupełnij profil"}</small>
          </span>
          <i data-lucide={"chevron-right"}></i>
        </a>
        <nav className={"dash-nav"} aria-label={"Panel opiekuna"}>
          <p className={"nav-label"}>{"Twój panel"}</p>
          <a href={"/dashboard/"} data-nav={"overview"}>
            <i data-lucide={"layout-dashboard"}></i>
            <span>{"Mój panel"}</span>
          </a>
          <a href={"/dashboard/new/"} data-nav={"new"}>
            <i data-lucide={"circle-plus"}></i>
            <span>{"Dodaj zwierzaka"}</span>
          </a>
          <a href={"/dashboard/listings/"} data-nav={"listings"}>
            <i data-lucide={"paw-print"}></i>
            <span>{"Moje ogłoszenia"}</span>
          </a>
          <a
            href={"/dashboard/lost-found/"}
            aria-current={"page"}
            data-nav={"lost-found"}
          >
            <i data-lucide={"map-pin"}></i>
            <span>{"Zaginione i znalezione"}</span>
          </a>
          <p className={"nav-label"}>{"Pomagaj"}</p>
          <a href={"/dashboard/donations/"} data-nav={"donations"}>
            <i data-lucide={"hand-heart"}></i>
            <span>{"Podaruj karmę"}</span>
          </a>
          <a href={"/dashboard/history/"} data-nav={"history"}>
            <i data-lucide={"history"}></i>
            <span>{"Historia pomocy"}</span>
          </a>
          <p className={"nav-label"}>{"Twoje konto"}</p>
          <a href={"/dashboard/messages/"} data-nav={"messages"}>
            <i data-lucide={"messages-square"}></i>
            <span>{"Wiadomości"}</span>
            <span className={"nav-count"} id={"message-count"}></span>
          </a>
          <a href={"/dashboard/profile/"} data-nav={"profile"}>
            <i data-lucide={"user-round"}></i>
            <span>{"Mój profil"}</span>
          </a>
        </nav>
        <div className={"sidebar-bottom"}>
          <a className={"site-return"} href={"/"}>
            <i data-lucide={"arrow-left"}></i>
            {"Wróć do RafRaf"}
          </a>
        </div>
      </aside>
      <div className={"dash-workspace"}>
        <header className={"dash-topbar"}>
          <div className={"topbar-inner"}>
            <div className={"topbar-left"}>
              <button
                className={"icon-btn sidebar-toggle"}
                id={"sidebar-toggle"}
                aria-label={"Otwórz menu panelu"}
                aria-expanded={"false"}
                aria-controls={"dashboard-sidebar"}
              >
                <i data-lucide={"menu"}></i>
              </button>
              <a href={"/dashboard/"}>{"Panel opiekuna"}</a>
              <i data-lucide={"chevron-right"}></i>
              <span>{"Zaginione i znalezione"}</span>
            </div>
            <div className={"topbar-actions"}>
              <button
                className={"header-guide"}
                data-tour={""}
                aria-label={"Przewodnik"}
              >
                <i data-lucide={"compass"}></i>
                <span>{"Przewodnik"}</span>
              </button>
              <span className={"topbar-divider"} aria-hidden={"true"}></span>
              <button
                className={"icon-btn"}
                id={"theme-toggle"}
                aria-label={"Włącz tryb ciemny"}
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
                    <button
                      data-palette-option={"coconut"}
                      aria-pressed={"true"}
                    >
                      <span className={"palette-dot coconut"}></span>
                      <span>
                        {"Kokos"}
                        <small>{"Krem i ciepły brąz"}</small>
                      </span>
                      <i data-lucide={"check"}></i>
                    </button>
                    <button
                      data-palette-option={"coast"}
                      aria-pressed={"false"}
                    >
                      <span className={"palette-dot coast"}></span>
                      <span>
                        {"Wybrzeże"}
                        <small>{"Piasek i głęboki turkus"}</small>
                      </span>
                      <i data-lucide={"check"}></i>
                    </button>
                    <button
                      data-palette-option={"forest"}
                      aria-pressed={"false"}
                    >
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
              <a
                className={"icon-btn topbar-messages"}
                href={"/dashboard/messages/"}
                aria-label={"Wiadomości"}
              >
                <i data-lucide={"messages-square"}></i>
              </a>
              <a
                className={"topbar-profile"}
                id={"topbar-profile"}
                href={"/dashboard/profile/"}
                aria-label={"Mój profil"}
              >
                <span className={"avatar"} id={"topbar-avatar"}>
                  <i data-lucide={"user-round"}></i>
                </span>
              </a>
            </div>
          </div>
        </header>
        <main
          id={"dashboard-main"}
          className={"dash-main"}
          tabIndex={-1}
        ></main>
      </div>
      <dialog
        className={"dash-dialog"}
        id={"action-dialog"}
        aria-labelledby={"dialog-title"}
      >
        <button
          className={"dialog-close icon-btn"}
          data-close-dialog={""}
          aria-label={"Zamknij"}
        >
          <i data-lucide={"x"}></i>
        </button>
        <div id={"dialog-content"}></div>
      </dialog>
      <div id={"tour-spotlight"} hidden={true}></div>
      <dialog
        className={"tour-dialog"}
        id={"tour-dialog"}
        aria-labelledby={"tour-title"}
      >
        <div className={"tour-progress"}>
          <span id={"tour-progress-fill"}></span>
        </div>
        <div className={"tour-top"}>
          <span>{"SZYBKI PRZEWODNIK"}</span>
          <button
            className={"icon-btn"}
            data-tour-close={""}
            aria-label={"Zamknij przewodnik"}
          >
            <i data-lucide={"x"}></i>
          </button>
        </div>
        <div className={"tour-meta"}>
          <span className={"tour-symbol"} id={"tour-symbol"}>
            <i data-lucide={"compass"}></i>
          </span>
          <span id={"tour-step"}></span>
        </div>
        <h2 id={"tour-title"}></h2>
        <p id={"tour-description"}></p>
        <div className={"tour-bottom"}>
          <button className={"quiet-btn"} id={"tour-prev"}>
            {"Wstecz"}
          </button>
          <div id={"tour-dots"}></div>
          <button className={"btn btn-primary"} id={"tour-next"}>
            {"Dalej"}
            <i data-lucide={"arrow-right"}></i>
          </button>
        </div>
      </dialog>
      <div
        className={"dash-toast"}
        id={"dash-toast"}
        role={"status"}
        hidden={true}
      ></div>
    </>
  );
}
