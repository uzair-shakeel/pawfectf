"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, RotateCcw, SearchX } from "lucide-react";
import DesignShell from "./DesignShell";
import SearchWorkbench, { EMPTY_FILTERS } from "./SearchWorkbench";
import PetCard from "./PetCard";
import { catalogQuery, filterPets, listingNoun, normalizePet, speciesId } from "./pets";
import { getAllPets } from "../../services/petService";
import { mergeWithDemoPets } from "../../lib/demoPets";

function filtersFromParams(searchParams) {
  const sex = searchParams.get("sex");
  const seller = searchParams.get("seller");
  const age = searchParams.get("age");
  const sort = searchParams.get("sort");
  return {
    ...EMPTY_FILTERS,
    species: speciesId(searchParams.get("species") || "all"),
    location: searchParams.get("location") || "",
    age: age === "young" || age === "adult" ? age : "all",
    sex: sex === "Samiec" || sex === "Samica" ? sex : "all",
    seller: seller === "shelter" || seller === "foundation" || seller === "private" ? seller : "all",
    sort: sort === "age-youngest" || sort === "age-oldest" ? sort : "newest",
  };
}

export default function CatalogView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pets, setPets] = useState([]);
  const [filters, setFilters] = useState(() => filtersFromParams(searchParams));

  useEffect(() => {
    setFilters(filtersFromParams(searchParams));
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;
    getAllPets()
      .then((list) => {
        if (cancelled) return;
        const adoption = (list || []).filter((pet) => pet.type !== "food_donation");
        setPets(mergeWithDemoPets(adoption).map(normalizePet));
      })
      .catch(() => {
        if (!cancelled) setPets(mergeWithDemoPets([]).map(normalizePet));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => filterPets(pets, filters), [pets, filters]);

  const update = (next) => {
    setFilters(next);
    router.replace(catalogQuery(next), { scroll: false });
  };

  return (
    <DesignShell>
      <main id="main">
        <section className="container catalog-heading">
          <h1>Poznaj swojego nowego przyjaciela.</h1>
          <p>Psy, koty i inne zwierzęta czekające na dom. Znajdź towarzysza, którego potrzeby pasują do Twojej codzienności.</p>
        </section>
        <section className="container search-section" aria-label="Wyszukiwanie zwierząt">
          <SearchWorkbench filters={filters} onChange={update} onReset={() => update(EMPTY_FILTERS)} />
        </section>
        <section className="container section listings-section" id="ogloszenia">
          <div className="section-heading">
            <div>
              <h2>Ogłoszenia adopcyjne</h2>
              <p aria-live="polite">{filtered.length} {listingNoun(filtered.length)} do adopcji.</p>
            </div>
            <div className="listing-controls">
              <label className="sort-label">
                Sortuj
                <select value={filters.sort} onChange={(event) => update({ ...filters, sort: event.target.value })}>
                  <option value="newest">Najnowsze</option>
                  <option value="age-youngest">Wiek: najmłodsze</option>
                  <option value="age-oldest">Wiek: najstarsze</option>
                </select>
              </label>
            </div>
          </div>
          <div className="pet-grid">
            {filtered.map((pet) => <PetCard key={pet.id} pet={pet} />)}
          </div>
          <div className="empty-state" hidden={filtered.length > 0}>
            <SearchX className="empty-icon" />
            <h3>Brak pasujących ogłoszeń.</h3>
            <p>Zmień lokalizację lub pozostałe filtry.</p>
            <button className="button button-primary" type="button" onClick={() => update(EMPTY_FILTERS)}>
              <RotateCcw />
              Pokaż wszystkie
            </button>
          </div>
        </section>
        <section className="container seller-cta">
          <div>
            <h2>Szukasz domu dla zwierzaka?</h2>
            <p>Dodaj zdjęcia, opis i najważniejsze informacje.</p>
          </div>
          <Link className="button button-primary" href="/dashboard/pets/add">
            Dodaj ogłoszenie
            <Plus />
          </Link>
        </section>
      </main>
    </DesignShell>
  );
}
