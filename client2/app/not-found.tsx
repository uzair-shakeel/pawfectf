export default function NotFound() {
  return (
    <main
      className="container"
      style={{ paddingBlock: 100, textAlign: "center" }}
    >
      <h1>Nie znaleziono strony</h1>
      <p>To ogłoszenie lub strona nie jest już dostępna.</p>
      <a className="button button-primary" href="/pets/">
        Zobacz ogłoszenia
      </a>
    </main>
  );
}
