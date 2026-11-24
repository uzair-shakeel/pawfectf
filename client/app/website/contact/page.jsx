"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, MessagesSquare, PawPrint } from "lucide-react";
import DesignShell from "../../../components/design/DesignShell";

export default function ContactPage() {
  const [status, setStatus] = useState("");

  const submit = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const topic = String(data.get("topic") || "Wiadomość");
    const message = String(data.get("message") || "").trim();
    if (!name || !email || message.length < 10) {
      setStatus("Uzupełnij imię, e-mail i wiadomość (co najmniej 10 znaków).");
      return;
    }
    const body = `Od: ${name} <${email}>\nTemat: ${topic}\n\n${message}`;
    window.location.href = `mailto:support@rafraf.pl?subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(body)}`;
    setStatus("Otwieramy wiadomość e-mail do zespołu RafRaf.");
  };

  return (
    <DesignShell>
      <main id="main" className="community-main container contact-page">
        <section className="contact-layout">
          <div className="contact-copy">
            <span className="page-eyebrow"><MessagesSquare />Kontakt</span>
            <h1>Porozmawiajmy.</h1>
            <p>Masz pytanie, pomysł albo potrzebujesz pomocy z ogłoszeniem? Napisz do nas.</p>
            <a className="contact-email" href="mailto:support@rafraf.pl">
              <span><Mail />Napisz do zespołu RafRaf</span>
              <strong>support@rafraf.pl</strong>
              <ArrowUpRight />
            </a>
            <div className="contact-shortcuts">
              <h2>Możemy też pomóc tutaj</h2>
              <Link href="/website/pets"><PawPrint /><span><strong>Chcę adoptować</strong><small>Poznaj zwierzęta i ich opiekunów.</small></span><ArrowUpRight /></Link>
              <Link href="/website/lost-found"><MapPin /><span><strong>Szukam zwierzaka</strong><small>Zaginione i znalezione w Twojej okolicy.</small></span><ArrowUpRight /></Link>
              <Link href="/website/faq"><MessagesSquare /><span><strong>Mam pytanie</strong><small>Sprawdź odpowiedzi.</small></span><ArrowUpRight /></Link>
            </div>
          </div>
          <div className="contact-form-panel">
            <div className="form-heading">
              <h2>W czym możemy pomóc?</h2>
              <p>Opisz swoją sprawę. Jeśli dotyczy ogłoszenia, dodaj jego link.</p>
            </div>
            <form id="contact-form" className="community-form" onSubmit={submit}>
              <div className="field-row">
                <div className="community-field">
                  <label htmlFor="contact-name">Twoje imię</label>
                  <input id="contact-name" name="name" required maxLength={80} placeholder="Jak się do Ciebie zwracać?" autoComplete="given-name" />
                </div>
                <div className="community-field">
                  <label htmlFor="contact-email">Adres e-mail</label>
                  <input id="contact-email" name="email" type="email" required maxLength={254} placeholder="twoj@email.pl" autoComplete="email" />
                </div>
              </div>
              <div className="community-field">
                <label htmlFor="contact-topic">Temat wiadomości</label>
                <select id="contact-topic" name="topic" defaultValue="Pytanie ogólne">
                  <option>Pytanie ogólne</option>
                  <option>Adopcja i ogłoszenia</option>
                  <option>Zaginione lub znalezione zwierzę</option>
                  <option>Problem techniczny</option>
                  <option>Współpraca</option>
                </select>
              </div>
              <div className="community-field">
                <label htmlFor="contact-message">Wiadomość</label>
                <textarea id="contact-message" name="message" required minLength={10} maxLength={5000} rows={6} placeholder="Napisz, w czym możemy pomóc…" />
              </div>
              {status ? <p className="form-error" role="alert">{status}</p> : null}
              <div className="contact-submit">
                <button className="button button-primary" type="submit">Przygotuj wiadomość <ArrowUpRight /></button>
                <p>Wiadomość wyślesz ze swojej skrzynki e-mail.</p>
              </div>
            </form>
          </div>
        </section>
      </main>
    </DesignShell>
  );
}
