"use client";

import Link from "next/link";
import { Heart, PawPrint, Search, UserRound } from "lucide-react";
import DesignFrame from "./DesignFrame";
import { FavoritesProvider } from "./FavoritesContext";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

export default function DesignShell({ children }) {
  return (
    <FavoritesProvider>
      <DesignFrame>
        <a className="skip-link" href="#main">Przejdź do treści</a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <nav className="mobile-bottom-nav" aria-label="Skróty">
          <Link href="/website/pets"><PawPrint />Adoptuj</Link>
          <Link href="/website/lost-found"><Search />Zaginione</Link>
          <Link href="/wishlist"><Heart />Zapisane</Link>
          <Link href="/dashboard"><UserRound />Konto</Link>
        </nav>
      </DesignFrame>
    </FavoritesProvider>
  );
}
