export function SiteFooter() {
  return (
    <footer className={"site-footer"}>
      <div className={"container"}>
        <div className={"footer-top"}>
          <div className={"footer-brand"}>
            <a className={"brand"} href={"/"}>
              {"rafraf"}
              <span>{"."}</span>
            </a>
            <p>
              {"Pomagamy zwierzętom znaleźć dom."}
              <br />
              {"Bezpośrednio z opiekunami."}
            </p>
          </div>
          <div className={"footer-links"}>
            <h3>{"Adoptuj"}</h3>
            <a href={"/pets/?species=dog"}>{"Psy"}</a>
            <a href={"/pets/?species=cat"}>{"Koty"}</a>
            <a href={"/pets/"}>{"Wszystkie zwierzęta"}</a>
            <a href={"/#opiekunowie"}>{"Schroniska i fundacje"}</a>
          </div>
          <div className={"footer-links"}>
            <h3>{"RafRaf"}</h3>
            <a href={"/missing/"}>{"Zaginione"}</a>
            <a href={"/found/"}>{"Znalezione"}</a>
            <a href={"/#poradnik"}>{"Poradnik"}</a>
            <a href={"/contact/"}>{"Kontakt"}</a>
          </div>
          <section
            className={"footer-newsletter"}
            aria-labelledby={"newsletter-title"}
          >
            <h3 id={"newsletter-title"}>{"Newsletter"}</h3>
            <p>{"Historie adopcji i porady prosto do Twojej skrzynki."}</p>
            <form
              className={"newsletter-form"}
              id={"newsletter-form"}
              noValidate={true}
            >
              <input
                id={"newsletter-email"}
                type={"email"}
                name={"email"}
                placeholder={"Twój adres e-mail"}
                aria-label={"Twój adres e-mail"}
                autoComplete={"email"}
                required={true}
                maxLength={254}
                aria-describedby={"newsletter-error"}
              />
              <button className={"button button-primary"} type={"submit"}>
                {"Zapisz się"}
                <i data-lucide={"arrow-right"}></i>
              </button>
              <p
                id={"newsletter-error"}
                className={"newsletter-error"}
                role={"alert"}
                hidden={true}
              ></p>
            </form>
          </section>
        </div>
        <div className={"footer-bottom"}>
          <span>{"© 2026 RafRaf"}</span>
          <span>{"Małe spotkanie. Wielka znajomość."}</span>
        </div>
      </div>
    </footer>
  );
}
