"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DesignShell from "../../components/design/DesignShell";
import PetCard from "../../components/design/PetCard";
import { normalizePet } from "../../components/design/pets";
import { getAllPets } from "../../services/petService";
import { getWishlist } from "../../services/userService";
import { useAuth } from "../../lib/auth/AuthContext";

export default function WishlistPage() {
  const { isSignedIn, getToken } = useAuth();
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        if (isSignedIn) {
          const list = await getWishlist(getToken);
          if (!cancelled) setPets((Array.isArray(list) ? list : []).map(normalizePet));
        } else {
          const liked = JSON.parse(localStorage.getItem("rafraf_liked_pets") || "[]");
          if (!liked.length) {
            if (!cancelled) setPets([]);
            return;
          }
          const all = await getAllPets();
          if (!cancelled) {
            setPets(all.filter((pet) => liked.includes(pet._id)).map(normalizePet));
          }
        }
      } catch {
        if (!cancelled) setPets([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isSignedIn, getToken]);

  return (
    <DesignShell>
      <main id="main">
        <section className="container catalog-heading">
          <h1>Zapisane ogłoszenia.</h1>
          <p>{loading ? "Wczytywanie listy." : pets.length ? `${pets.length} zapisanych zwierząt.` : "Nie masz jeszcze zapisanych ogłoszeń."}</p>
        </section>
        <section className="container section listings-section">
          {pets.length > 0 ? (
            <div className="pet-grid">
              {pets.map((pet) => <PetCard key={pet.id} pet={pet} />)}
            </div>
          ) : !loading ? (
            <div className="empty-state">
              <h3>Lista jest pusta.</h3>
              <p>Zaznacz serce przy zwierzaku, żeby wrócić do niego później.</p>
              <Link className="button button-primary" href="/website/pets">Przeglądaj ogłoszenia</Link>
            </div>
          ) : null}
        </section>
      </main>
    </DesignShell>
  );
}
