"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function SiteFooter() {
  const [error, setError] = useState("");

  const submitNewsletter = (event) => {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");
    const value = String(email || "").trim();
    if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("Podaj poprawny adres e-mail.");
      return;
    }
    setError("");
    const body = `Chcę dołączyć do newslettera RafRaf.\n\nMój adres e-mail: ${value}\n\nProszę o potwierdzenie zapisu.`;
    window.location.href = `mailto:support@rafraf.pl?subject=${encodeURIComponent("Newsletter RafRaf — prośba o zapis")}&body=${encodeURIComponent(body)}`;
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link className="brand" href="/">rafraf<span>.</span></Link>
            <p>Pomagamy zwierzętom znaleźć dom.<br />Bezpośrednio z opiekunami.</p>
          </div>
          <div className="footer-links">
            <h3>Adoptuj</h3>
            <Link href="/website/pets?species=dog">Psy</Link>
            <Link href="/website/pets?species=cat">Koty</Link>
            <Link href="/website/pets">Wszystkie zwierzęta</Link>
            <Link href="/#opiekunowie">Schroniska i fundacje</Link>
          </div>
          <div className="footer-links">
            <h3>RafRaf</h3>
            <Link href="/website/lost-found">Zaginione</Link>
            <Link href="/website/lost-found?type=found">Znalezione</Link>
            <Link href="/#poradnik">Poradnik</Link>
            <Link href="/website/contact">Kontakt</Link>
          </div>
          <section className="footer-newsletter" aria-labelledby="newsletter-title">
            <h3 id="newsletter-title">Newsletter</h3>
            <p>Historie adopcji i porady prosto do Twojej skrzynki.</p>
            <form className="newsletter-form" noValidate onSubmit={submitNewsletter}>
              <input
                type="email"
                name="email"
                placeholder="Twój adres e-mail"
                aria-label="Twój adres e-mail"
                autoComplete="email"
                required
                maxLength={254}
                aria-invalid={error ? "true" : undefined}
                aria-describedby="newsletter-error"
                onChange={() => setError("")}
              />
              <button className="button button-primary" type="submit">
                Zapisz się
                <ArrowRight />
              </button>
              <p id="newsletter-error" className="newsletter-error" role="alert" hidden={!error}>{error}</p>
            </form>
          </section>
        </div>
        <div className="footer-bottom">
          <span>© 2026 RafRaf</span>
          <span>Małe spotkanie. Wielka znajomość.</span>
        </div>
      </div>
    </footer>
  );
}
