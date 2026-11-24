"use client";

import DesignShell from "../../../components/design/DesignShell";

const QUESTIONS = [
  ["Jak znaleźć odpowiedniego zwierzaka?", "Wybierz gatunek i lokalizację. Możesz też określić wiek i płeć. Potem porozmawiaj z opiekunem."],
  ["Jak wygląda proces adopcji?", "Poznaj zwierzaka, ustal spotkanie i warunki adopcji ze schroniskiem, fundacją albo prywatnym opiekunem."],
  ["Jak dodać ogłoszenie?", "Załóż konto i wybierz „Dodaj ogłoszenie”. Zdjęcia i opis zapisują się na Twoim koncie."],
  ["Czy ogłoszenie jest płatne?", "Podstawowe ogłoszenia adopcyjne są bezpłatne."],
  ["Co zrobić, gdy zwierzak zaginął?", "Dodaj aktualne zdjęcie, miejsce, datę i opis. Zgłoszenie pojawi się na liście zaginionych."],
];

export default function FAQPage() {
  return (
    <DesignShell>
      <main id="main" className="container section faq-section">
        <div className="faq-layout">
          <div>
            <h1>Pytania i odpowiedzi</h1>
            <p>Najważniejsze informacje w jednym miejscu.</p>
          </div>
          <div className="faq-list">
            {QUESTIONS.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </main>
    </DesignShell>
  );
}
