"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../lib/auth/AuthContext";
import { getWishlist, likePet, passPet } from "../../services/userService";

const KEY = "rafraf_liked_pets";
const FavoritesContext = createContext(null);

function readLocal() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }) {
  const { isSignedIn, getToken } = useAuth();
  const [ids, setIds] = useState([]);

  useEffect(() => {
    setIds(readLocal());
    if (!isSignedIn) return;
    let cancelled = false;
    getWishlist(getToken)
      .then((list) => {
        if (cancelled || !Array.isArray(list)) return;
        const next = list.map((pet) => String(pet._id || pet.id)).filter(Boolean);
        setIds(next);
        localStorage.setItem(KEY, JSON.stringify(next));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isSignedIn, getToken]);

  const toggle = useCallback(async (id) => {
    const key = String(id);
    const current = readLocal();
    const has = current.includes(key);
    const next = has ? current.filter((item) => item !== key) : [...current, key];
    setIds(next);
    localStorage.setItem(KEY, JSON.stringify(next));
    if (!isSignedIn || key.startsWith("demo-")) return;
    try {
      if (has) await passPet(key, getToken);
      else await likePet(key, getToken);
    } catch {
      setIds(current);
      localStorage.setItem(KEY, JSON.stringify(current));
    }
  }, [getToken, isSignedIn]);

  const value = useMemo(() => ({ ids, toggle, has: (id) => ids.includes(String(id)) }), [ids, toggle]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const value = useContext(FavoritesContext);
  if (!value) throw new Error("useFavorites must be used inside FavoritesProvider");
  return value;
}
