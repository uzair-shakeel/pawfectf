"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { createLostFound } from "../../../../services/lostFoundService";
import { useAuth } from "../../../../lib/auth/AuthContext";

function ReportForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { getToken } = useAuth();
  const [type, setType] = useState(params.get("type") === "Found" ? "Found" : "Lost");
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onFiles = (event) => {
    const files = Array.from(event.target.files || []);
    setImages((current) => [...current, ...files]);
    setPreviews((current) => [...current, ...files.map((file) => URL.createObjectURL(file))]);
  };

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = new FormData();
    payload.append("type", type);
    ["title", "description", "species", "breed", "gender", "color", "dateLostOrFound", "contactPhone", "contactEmail"].forEach((key) => {
      payload.append(key, String(form.get(key) || ""));
    });
    payload.append("location", JSON.stringify({
      type: "Point",
      coordinates: [21.01178, 52.22977],
      city: String(form.get("city") || ""),
    }));
    images.forEach((file) => payload.append("images", file));
    try {
      await createLostFound(payload, getToken);
      router.push("/dashboard/lost-found");
    } catch {
      setError("Nie udało się zapisać zgłoszenia.");
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">{type === "Found" ? "Znalezione" : "Zaginione"}</p>
          <h1>{type === "Found" ? "Znalazłem zwierzaka" : "Zgłoś zaginięcie"}</h1>
          <p>Im więcej konkretów, tym szybciej ktoś może pomóc.</p>
        </div>
      </div>
      <form className="form-layout" onSubmit={submit}>
        <section className="panel form-panel">
          <div className="tabs" style={{ marginBottom: 20 }}>
            <button type="button" aria-pressed={type === "Lost"} onClick={() => setType("Lost")}>Zaginione</button>
            <button type="button" aria-pressed={type === "Found"} onClick={() => setType("Found")}>Znalezione</button>
          </div>
          <div className="form-grid">
            <label className="field full"><span>Tytuł</span><input name="title" required placeholder="Na przykład rudy kot, okolica Mokotowa" /></label>
            <label className="field"><span>Gatunek</span>
              <select name="species" defaultValue="Dog">
                <option value="Dog">Pies</option>
                <option value="Cat">Kot</option>
                <option value="Bird">Ptak</option>
                <option value="Other">Inne</option>
              </select>
            </label>
            <label className="field"><span>Rasa</span><input name="breed" placeholder="Jeśli znasz" /></label>
            <label className="field"><span>Płeć</span>
              <select name="gender" defaultValue="Unknown">
                <option value="Unknown">Nie wiem</option>
                <option value="Male">Samiec</option>
                <option value="Female">Samica</option>
              </select>
            </label>
            <label className="field"><span>Kolor</span><input name="color" /></label>
            <label className="field"><span>Miasto</span><input name="city" required placeholder="Warszawa" /></label>
            <label className="field"><span>Data</span><input name="dateLostOrFound" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} /></label>
            <label className="field"><span>Telefon</span><input name="contactPhone" /></label>
            <label className="field"><span>E-mail</span><input name="contactEmail" type="email" /></label>
            <label className="field full"><span>Opis</span><textarea name="description" required placeholder="Wygląd, obroża, miejsce i godzina." /></label>
            <label className="upload-box full">
              <strong>Dodaj zdjęcia</strong>
              <small>JPG lub PNG</small>
              <input type="file" accept="image/*" multiple onChange={onFiles} />
            </label>
          </div>
          {previews.length > 0 && (
            <div className="upload-thumbs">
              {previews.map((src, index) => (
                <div className="upload-thumb" key={src}>
                  <img src={src} alt="" />
                  <button type="button" aria-label="Usuń zdjęcie" onClick={() => {
                    setImages((current) => current.filter((_, item) => item !== index));
                    setPreviews((current) => current.filter((_, item) => item !== index));
                  }}>×</button>
                </div>
              ))}
            </div>
          )}
          {error ? <p className="form-error">{error}</p> : null}
          <div className="form-actions">
            <span className="form-hint">Zgłoszenie pojawi się na publicznej liście.</span>
            <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? "Zapisywanie…" : "Opublikuj zgłoszenie"}</button>
          </div>
        </section>
      </form>
    </>
  );
}

export default function NewLostFoundPage() {
  return (
    <Suspense fallback={null}>
      <ReportForm />
    </Suspense>
  );
}
