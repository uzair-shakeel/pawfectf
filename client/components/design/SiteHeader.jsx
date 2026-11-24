"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleHelp,
  CircleUserRound,
  Heart,
  Mail,
  MapPin,
  Menu,
  Moon,
  Palette,
  PawPrint,
  Plus,
  Search,
  Sun,
  X,
} from "lucide-react";
import { useAuth } from "../../lib/auth/AuthContext";
import { useFavorites } from "./FavoritesContext";
import { applyAppearance, readAppearance } from "./DesignFrame";

const LINKS = [
  { href: "/website/pets", label: "Adoptuj", icon: PawPrint, match: "/website/pets" },
  { href: "/website/lost-found", label: "Zaginione", icon: Search, match: "/website/lost-found" },
  { href: "/wishlist", label: "Zapisane", icon: Heart, match: "/wishlist" },
  { href: "/#faq", label: "FAQ", icon: CircleHelp, match: "" },
  { href: "/website/contact", label: "Kontakt", icon: Mail, match: "/website/contact" },
];

function displayName(user) {
  if (!user) return "";
  const full = [user.firstName, user.lastName].filter(Boolean).join(" ");
  return user.name || full || user.username || "";
}

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { isSignedIn, user } = useAuth();
  const { ids } = useFavorites();
  const name = displayName(user);
  const [menuOpen, setMenuOpen] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [palette, setPalette] = useState("coconut");
  const [mode, setMode] = useState("light");

  useEffect(() => {
    const saved = readAppearance();
    setPalette(saved.palette || document.documentElement.dataset.palette || "coconut");
    setMode(saved.mode || document.documentElement.dataset.mode || "light");
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setAppearanceOpen(false);
  }, [pathname]);

  const choose = (next) => {
    const value = {
      palette: next.palette || palette,
      mode: next.mode || mode,
    };
    setPalette(value.palette);
    setMode(value.mode);
    applyAppearance(value);
  };

  const accountHref = isSignedIn ? "/dashboard" : "/sign-in";
  const addHref = isSignedIn ? "/dashboard/pets/add" : "/sign-in";

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="RafRaf — strona główna">
          rafraf<span>.</span>
        </Link>
        <nav className="desktop-nav" aria-label="Nawigacja główna">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={link.match && pathname.startsWith(link.match) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <div className="header-tools">
            <Link className="icon-button favorites-trigger" href="/wishlist" aria-label="Zapisane ogłoszenia" title="Zapisane">
              <Heart />
              <span className="favorite-count" hidden={ids.length === 0}>{ids.length}</span>
            </Link>
            <button
              className="icon-button theme-toggle"
              type="button"
              aria-label={mode === "dark" ? "Włącz tryb jasny" : "Włącz tryb ciemny"}
              title={mode === "dark" ? "Włącz tryb jasny" : "Włącz tryb ciemny"}
              onClick={() => choose({ mode: mode === "dark" ? "light" : "dark" })}
            >
              {mode === "dark" ? <Sun /> : <Moon />}
            </button>
            <div className="appearance-control">
              <button
                className="icon-button appearance-trigger"
                type="button"
                aria-label="Ustawienia wyglądu"
                aria-expanded={appearanceOpen}
                aria-controls="appearance-panel"
                title="Kolory i wygląd"
                onClick={() => setAppearanceOpen((open) => !open)}
              >
                <Palette />
              </button>
              <div className="appearance-panel" id="appearance-panel" hidden={!appearanceOpen}>
                <div className="appearance-panel-title">
                  <span>Wygląd strony</span>
                  <button className="icon-button" type="button" aria-label="Zamknij ustawienia wyglądu" onClick={() => setAppearanceOpen(false)}>
                    <X />
                  </button>
                </div>
                <p className="appearance-label">Kolory natury</p>
                <div className="palette-picker" role="group" aria-label="Paleta kolorów">
                  {[
                    ["coconut", "Kokos", "Krem i ciepły brąz"],
                    ["coast", "Wybrzeże", "Piasek i głęboki turkus"],
                    ["forest", "Las", "Jasny kamień i mech"],
                  ].map(([id, label, hint]) => (
                    <button key={id} type="button" data-palette-option={id} aria-pressed={palette === id} onClick={() => choose({ palette: id })}>
                      <span className={`palette-dot ${id}`} />
                      <span>{label}<small>{hint}</small></span>
                      <Check />
                    </button>
                  ))}
                </div>
                <p className="appearance-label">Tryb wyświetlania</p>
                <div className="mode-picker" role="group" aria-label="Tryb wyświetlania">
                  <button type="button" aria-label="Tryb jasny" aria-pressed={mode === "light"} onClick={() => choose({ mode: "light" })}>
                    <Sun /><span>Jasny</span>
                  </button>
                  <button type="button" aria-label="Tryb ciemny" aria-pressed={mode === "dark"} onClick={() => choose({ mode: "dark" })}>
                    <Moon /><span>Ciemny</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
          <button
            className={name ? "account-button is-signed-in" : "account-button"}
            type="button"
            title={name || "Moje konto"}
            aria-label={name ? `${name} — moje konto` : "Moje konto"}
            onClick={() => router.push(accountHref)}
          >
            <CircleUserRound />
            <span>{name || "Moje konto"}</span>
          </button>
          <Link className="button button-primary add-button" href={addHref}>
            <Plus />
            <span>Dodaj ogłoszenie</span>
          </Link>
          <button
            id="menu-button"
            className="icon-button mobile-menu-button"
            type="button"
            aria-label={menuOpen ? "Zamknij menu" : "Otwórz menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <nav id="mobile-menu" className="mobile-menu" aria-label="Nawigacja mobilna" hidden={!menuOpen}>
        <div className="mobile-menu-links">
          <Link href="/website/pets" aria-current={pathname.startsWith("/website/pets") ? "page" : undefined}>
            <PawPrint /><span>Adoptuj</span><ChevronRight />
          </Link>
          <Link href="/website/lost-found">
            <Search /><span>Zaginione</span><ChevronRight />
          </Link>
          <Link href="/website/lost-found?type=found">
            <MapPin /><span>Znalezione</span><ChevronRight />
          </Link>
          <Link href="/wishlist" aria-current={pathname.startsWith("/wishlist") ? "page" : undefined}>
            <Heart /><span>Zapisane</span><ChevronRight />
          </Link>
          <Link href="/#faq">
            <CircleHelp /><span>Pytania i odpowiedzi</span><ChevronRight />
          </Link>
          <Link href="/website/contact">
            <Mail /><span>Kontakt</span><ChevronRight />
          </Link>
        </div>
        <div className="mobile-menu-footer">
          <Link className="mobile-account" href={accountHref}>
            <CircleUserRound />
            <span>{name || "Moje konto"}</span>
            <ArrowUpRight />
          </Link>
          <Link className="button button-primary" href={addHref}>
            <span>Dodaj ogłoszenie</span>
            <Plus />
          </Link>
        </div>
      </nav>
    </header>
  );
}
