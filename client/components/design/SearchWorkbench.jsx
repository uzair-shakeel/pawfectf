"use client";

import { useRouter } from "next/navigation";
import { ArrowUpRight, Bird, Cat, Dog, Fish, MapPin, PawPrint, Rabbit, RotateCcw, Search } from "lucide-react";
import { catalogQuery } from "./pets";

const CATEGORIES = [
  { id: "all", label: "Wszystkie", Icon: PawPrint },
  { id: "dog", label: "Psy", Icon: Dog },
  { id: "cat", label: "Koty", Icon: Cat },
  { id: "small", label: "Małe zwierzęta", Icon: Rabbit },
  { id: "bird", label: "Ptaki", Icon: Bird },
  { id: "other", label: "Pozostałe", Icon: Fish },
];

export const EMPTY_FILTERS = {
  species: "all",
  location: "",
  age: "all",
  sex: "all",
  seller: "all",
  sort: "newest",
};

export default function SearchWorkbench({ filters, onChange, onReset, submitToCatalog = false }) {
  const router = useRouter();
  const dirty = filters.species !== "all" || filters.location || filters.age !== "all" || filters.sex !== "all" || filters.seller !== "all";

  const set = (key, value) => onChange({ ...filters, [key]: value });

  const submit = (event) => {
    event.preventDefault();
    if (submitToCatalog) {
      router.push(catalogQuery(filters));
      return;
    }
    document.getElementById("ogloszenia")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="search-panel search-workbench">
      <div className="search-panel-heading">
        <h2>Znajdź zwierzaka do adopcji</h2>
        <button type="button" className="text-button search-reset" hidden={!dirty} onClick={onReset}>
          <RotateCcw />
          Wyczyść filtry
        </button>
      </div>
      <form className="search-form" onSubmit={submit}>
        <div className="search-category-row">
          <nav className="category-nav" aria-label="Kategorie zwierząt">
            {CATEGORIES.map(({ id, label, Icon }) => (
              <button key={id} type="button" aria-pressed={filters.species === id} onClick={() => set("species", id)}>
                <Icon />
                {label}
              </button>
            ))}
          </nav>
          <a className="guardian-link" href="/#opiekunowie">
            Schroniska i fundacje
            <ArrowUpRight />
          </a>
        </div>
        <div className="search-controls">
          <label className="refined-field location-field">
            <span>Lokalizacja</span>
            <span className="location-control">
              <MapPin />
              <input
                value={filters.location}
                placeholder="Miasto lub województwo"
                autoComplete="address-level2"
                onChange={(event) => set("location", event.target.value)}
              />
            </span>
          </label>
          <label className="refined-field">
            <span>Wiek</span>
            <select aria-label="Wiek zwierzaka" value={filters.age} onChange={(event) => set("age", event.target.value)}>
              <option value="all">Każdy wiek</option>
              <option value="young">Do 1 roku</option>
              <option value="adult">Powyżej 1 roku</option>
            </select>
          </label>
          <label className="refined-field">
            <span>Płeć</span>
            <select aria-label="Płeć zwierzaka" value={filters.sex} onChange={(event) => set("sex", event.target.value)}>
              <option value="all">Każda płeć</option>
              <option value="Samiec">Samiec</option>
              <option value="Samica">Samica</option>
            </select>
          </label>
          <label className="refined-field guardian-field">
            <span>Opiekun</span>
            <select aria-label="Opiekun zwierzaka" value={filters.seller} onChange={(event) => set("seller", event.target.value)}>
              <option value="all">Każdy opiekun</option>
              <option value="shelter">Schronisko</option>
              <option value="foundation">Fundacja</option>
              <option value="private">Osoba prywatna</option>
            </select>
          </label>
          <button type="submit" className="button button-primary search-submit">
            <Search />
            <span>Szukaj</span>
          </button>
        </div>
      </form>
    </div>
  );
}
