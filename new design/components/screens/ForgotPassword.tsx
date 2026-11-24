import { SiteHeader } from "@/components/SiteHeader";
import { AuthForm } from "@/components/auth/AuthForm";

export default function ForgotPassword() {
  return (
    <>
      <a className={"skip-link"} href={"/forgot-password/#main"}>
        {"Przejdź do treści"}
      </a>
      <SiteHeader />
      <main id={"main"} className={"auth-layout container"}>
        <section className={"auth-story"} aria-label={"Znajdź przyjaciela"}>
          <img
            className={"auth-story-image"}
            src={"/assets/adoption.jpg"}
            alt={"Kobieta przytulająca psa w parku"}
            width={"1024"}
            height={"1024"}
            fetchPriority={"high"}
          />
          <div className={"auth-story-copy"}>
            <span className={"auth-eyebrow"}>
              <i data-lucide={"paw-print"}></i>
              {"Bliskość zaczyna się tutaj"}
            </span>
            <h2>
              {"Tu zaczyna się"}
              <br />
              {"Wasza historia."}
            </h2>
            <p>
              {"Znajdź kogoś, kto będzie czekać"}
              <br />
              {"na Twój powrót."}
            </p>
          </div>
        </section>
        <section className={"auth-form-panel"} aria-labelledby={"auth-title"}>
          <nav className={"auth-tabs"} aria-label={"Dostęp do konta"}>
            <a href={"/login/"} aria-current={"page"}>
              {"Logowanie"}
            </a>
            <a href={"/signup/"}>{"Rejestracja"}</a>
          </nav>
          <h1 id={"auth-title"}>{"Zacznijmy od e-maila."}</h1>
          <p className={"auth-intro"}>
            {
              "Wpisz adres przypisany do Twojego konta, aby przejść do odzyskiwania hasła."
            }
          </p>
          <AuthForm mode="forgot-password" />
          <p className={"auth-switch"}>
            {"Pamiętasz już hasło? "}
            <a href={"/login/"}>
              {"Wróć do logowania"}
              <i data-lucide={"arrow-up-right"}></i>
            </a>
          </p>
        </section>
      </main>
      <footer className={"auth-page-footer container"}>
        <span>{"© 2026 RafRaf"}</span>
        <span>{"Pomagamy zwierzętom znaleźć dom."}</span>
      </footer>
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
