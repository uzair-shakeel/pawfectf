"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Camera, Check, Eye, ImagePlus, MapPin, PawPrint, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { useAuth } from "../../lib/auth/AuthContext";
import { addPet, analyzePetImage } from "../../services/petService";
import { getUserById } from "../../services/userService";
import { useSpeciesBreeds } from "../../hooks/useSpeciesBreeds";

export default function IntakeForm() {
  const router = useRouter();
  const { getToken, userId } = useAuth();
  const { getSpecies, getBreedsForSpecies } = useSpeciesBreeds();
  const [phase, setPhase] = useState("edit");
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [species, setSpecies] = useState("");
  const [breed, setBreed] = useState("");
  const [name, setName] = useState("");
  const [sex, setSex] = useState("");
  const [years, setYears] = useState("");
  const [months, setMonths] = useState("");
  const [city, setCity] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState({ type: "Point", coordinates: [21.0122, 52.2297] });
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [recognizing, setRecognizing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const photoInput = useRef(null);

  useEffect(() => {
    if (!userId) return;
    getUserById(userId, getToken).then((user) => {
      if (user?.location) setLocation(user.location);
      if (user?.location?.city) setCity(user.location.city);
    }).catch(() => {});
  }, [userId, getToken]);

  const speciesOptions = getSpecies();
  const breeds = useMemo(() => getBreedsForSpecies(species), [species, getBreedsForSpecies]);

  const addPhotos = async (files) => {
    const next = Array.from(files || []).filter((file) => file.type.startsWith("image/"));
    if (!next.length) return;
    setImages((current) => [...current, ...next]);
    setPreviews((current) => [...current, ...next.map((file) => URL.createObjectURL(file))]);
    if (images.length === 0) {
      setRecognizing(true);
      try {
        const result = await analyzePetImage(next[0], getToken);
        if (result?.species) setSpecies(result.species);
        if (result?.breed) setBreed(result.breed);
        if (result?.gender === "Female" || result?.gender === "Samica") setSex("Female");
        if (result?.gender === "Male" || result?.gender === "Samiec") setSex("Male");
        setNotice("Rozpoznaliśmy zwierzaka na zdjęciu. Sprawdź gatunek i rasę.");
      } catch {
        setNotice("");
      } finally {
        setRecognizing(false);
      }
    }
  };

  const removePhoto = (index) => {
    setImages((current) => current.filter((_, item) => item !== index));
    setPreviews((current) => current.filter((_, item) => item !== index));
  };

  const readyForPreview = () => {
    if (!images.length) return "Dodaj przynajmniej jedno zdjęcie.";
    if (!species || !breed) return "Wybierz gatunek i rasę.";
    if (!sex) return "Wybierz płeć.";
    if (!city.trim()) return "Podaj miejscowość.";
    if (description.trim().length < 20) return "Opis musi mieć co najmniej 20 znaków.";
    return "";
  };

  const publish = async () => {
    const problem = readyForPreview();
    if (problem) {
      setError(problem);
      setPhase("edit");
      return;
    }
    setSaving(true);
    setError("");
    const payload = new FormData();
    const totalMonths = (parseInt(years, 10) || 0) * 12 + (parseInt(months, 10) || 0);
    payload.append("name", name.trim() || breed);
    payload.append("species", species);
    payload.append("breed", breed);
    payload.append("ageMonths", String(totalMonths));
    payload.append("gender", sex);
    payload.append("size", "Medium");
    payload.append("coatLength", "Short");
    payload.append("description", description.trim());
    payload.append("location", JSON.stringify({ ...location, type: location?.type || "Point", city: city.trim() }));
    payload.append("title", name.trim() || breed);
    payload.append("make", species);
    payload.append("model", breed);
    payload.append("year", String(new Date().getFullYear()));
    payload.append("fuel", "Other");
    payload.append("mileage", "0");
    payload.append("condition", "Used");
    images.forEach((file) => payload.append("images", file));
    try {
      await addPet(payload, getToken);
      router.push("/dashboard/pets");
    } catch (err) {
      setError(err?.message || "Nie udało się opublikować ogłoszenia.");
      setSaving(false);
    }
  };

  return (
    <div className="quick-intake">
      <div className="page-heading intake-heading">
        <div>
          <h1>Dodaj zwierzaka</h1>
          <p>Dodaj zdjęcia, uzupełnij dane i opis.</p>
        </div>
        <Link className="quiet-btn" href="/dashboard/pets"><ArrowLeft />Moje ogłoszenia</Link>
      </div>
      <div className="intake-progress" aria-label="Przygotowanie ogłoszenia">
        <span className={images.length ? "done" : "current"}><Camera /><span>Zdjęcia</span></span>
        <i />
        <span className={phase === "preview" ? "done" : images.length ? "current" : ""}><SlidersHorizontal /><span>Szczegóły i opis</span></span>
        <i />
        <span className={phase === "preview" ? "current" : ""}><Eye /><span>Podgląd</span></span>
      </div>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <div className="intake-layout">
        <aside className="intake-photo-column">
          <section className="panel intake-photo-panel">
            <div className="intake-section-title">
              <div><h2>Zdjęcia</h2></div>
              <span className="intake-count">{images.length}</span>
            </div>
            <p className="intake-photo-auto-note"><Sparkles />Dodaj zdjęcie — rozpoznamy gatunek oraz rasę lub typ zwierzaka.</p>
            {previews[0] ? (
              <>
                <div className="intake-cover">
                  <img src={previews[0]} alt="Główne zdjęcie zwierzaka" />
                  <span>Zdjęcie główne</span>
                  <button type="button" className="intake-photo-remove" aria-label="Usuń zdjęcie główne" onClick={() => removePhoto(0)}><X /></button>
                </div>
                {previews.length > 1 && (
                  <div className="intake-thumbnails">
                    {previews.slice(1).map((src, index) => (
                      <div key={src}>
                        <img src={src} alt="" />
                        <button type="button" className="intake-photo-remove" aria-label="Usuń zdjęcie" onClick={() => removePhoto(index + 1)}><X /></button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : null}
            <div
              className={`intake-dropzone${previews.length ? " has-photos" : ""}${dragging ? " is-dragging" : ""}`}
              onDragEnter={(event) => { event.preventDefault(); setDragging(true); }}
              onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => { event.preventDefault(); setDragging(false); addPhotos(event.dataTransfer.files); }}
            >
              <span className="intake-upload-symbol"><ImagePlus /></span>
              {previews.length ? null : <h3>Przeciągnij zdjęcia tutaj</h3>}
              <button className="btn btn-primary" type="button" onClick={() => photoInput.current?.click()}><ImagePlus />Wybierz zdjęcia</button>
              <small>Minimum 1 zdjęcie · JPG, PNG, WebP</small>
              <input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(event) => { addPhotos(event.target.files); event.target.value = ""; }} />
            </div>
            {recognizing ? <p className="intake-recognition"><Sparkles /><span><strong>Sprawdzamy zdjęcie.</strong><p>Za chwilę uzupełnimy gatunek i rasę.</p></span></p> : null}
            {notice && !recognizing ? <p className="intake-recognition"><Sparkles /><span><strong>{notice}</strong></span></p> : null}
          </section>
        </aside>
        <div className="intake-details-column">
          {phase === "edit" ? (
            <form onSubmit={(event) => { event.preventDefault(); const problem = readyForPreview(); if (problem) setError(problem); else { setError(""); setPhase("preview"); } }}>
              <section className="panel intake-details-panel">
                <div className="intake-section-title"><div><h2>Szczegóły zwierzaka</h2></div><PawPrint /></div>
                <div className="intake-field-grid">
                  <label className="intake-field">Gatunek *<select value={species} required onChange={(event) => { setSpecies(event.target.value); setBreed(""); }}><option value="">Wybierz gatunek</option>{speciesOptions.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
                  <label className="intake-field">Rasa lub typ<select value={breed} required disabled={!species} onChange={(event) => setBreed(event.target.value)}><option value="">{species ? "Wybierz rasę lub typ" : "Najpierw wybierz gatunek"}</option>{breeds.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
                  <label className="intake-field">Imię · opcjonalnie<input value={name} maxLength={60} placeholder="Jak ma na imię?" onChange={(event) => setName(event.target.value)} /></label>
                  <label className="intake-field">Płeć *<select value={sex} required onChange={(event) => setSex(event.target.value)}><option value="">Wybierz płeć</option><option value="Female">Samica</option><option value="Male">Samiec</option></select></label>
                  <label className="intake-field">Lata<select value={years} onChange={(event) => setYears(event.target.value)}><option value="">Wybierz</option>{Array.from({ length: 31 }, (_, index) => <option key={index} value={String(index)}>{index}</option>)}</select></label>
                  <label className="intake-field">Miesiące<select value={months} onChange={(event) => setMonths(event.target.value)}><option value="">Wybierz</option>{Array.from({ length: 12 }, (_, index) => <option key={index} value={String(index)}>{index}</option>)}</select></label>
                  <label className="intake-field intake-location-field">Lokalizacja zwierzaka *<span className="intake-location-summary"><MapPin /><span><input value={city} required maxLength={160} placeholder="Miejscowość lub adres" onChange={(event) => setCity(event.target.value)} /></span></span></label>
                </div>
              </section>
              <section className="panel intake-story-panel">
                <div className="intake-section-title"><h2>Opis zwierzaka</h2></div>
                <label className="intake-field">
                  <span className="sr-only">Opis zwierzaka</span>
                  <textarea required minLength={20} maxLength={3000} rows={6} value={description} placeholder="Opisz charakter i potrzeby zwierzaka." onChange={(event) => setDescription(event.target.value)} />
                  <div className="intake-textarea-footer"><span>{description.length}/3000</span></div>
                </label>
              </section>
              <div className="intake-actions">
                <span />
                <button className="btn btn-primary" type="submit">Podgląd ogłoszenia<ArrowRight /></button>
              </div>
            </form>
          ) : (
            <section className="panel intake-review-panel">
              <div className="intake-section-title">
                <div><h2>Podgląd ogłoszenia</h2></div>
                <button className="quiet-btn" type="button" onClick={() => setPhase("edit")}><ArrowLeft />Edytuj</button>
              </div>
              <article className="intake-review">
                <div className="intake-review-heading">
                  <div>
                    <span className="intake-kicker">Do adopcji</span>
                    <h3>{name || `${species} do adopcji`}</h3>
                    <p>{breed || species}</p>
                  </div>
                  <PawPrint />
                </div>
                <div className="intake-review-facts">
                  <span><Check />{[years && `${years} lat`, months && `${months} mies.`].filter(Boolean).join(" ") || "Wiek niepodany"}</span>
                  <span><PawPrint />{sex === "Female" ? "Samica" : "Samiec"}</span>
                  <span><MapPin />{city}</span>
                </div>
                <p className="intake-review-description">{description}</p>
              </article>
              <div className="intake-review-notice"><Check /><p>Po publikacji ogłoszenie będzie widoczne dla wszystkich.</p></div>
              <div className="intake-actions">
                <button className="quiet-btn" type="button" onClick={() => setPhase("edit")}><ArrowLeft />Wróć do edycji</button>
                <button className="btn btn-primary" type="button" disabled={saving} onClick={publish}>{saving ? "Publikowanie…" : "Opublikuj ogłoszenie"}<Check /></button>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
