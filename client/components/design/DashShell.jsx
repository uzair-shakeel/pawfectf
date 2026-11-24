"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  CirclePlus,
  Compass,
  HandHeart,
  History,
  LayoutDashboard,
  MapPin,
  Menu,
  MessagesSquare,
  Moon,
  Palette,
  PawPrint,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { useAuth } from "../../lib/auth/AuthContext";
import { applyAppearance, readAppearance } from "./DesignFrame";

const NAV = [
  { href: "/dashboard/home", label: "Mój panel", icon: LayoutDashboard, group: "Twój panel" },
  { href: "/dashboard/pets/add", label: "Dodaj zwierzaka", icon: CirclePlus },
  { href: "/dashboard/pets", label: "Moje ogłoszenia", icon: PawPrint },
  { href: "/dashboard/lost-found", label: "Zaginione i znalezione", icon: MapPin },
  { href: "/dashboard/food-pets", label: "Podaruj karmę", icon: HandHeart, group: "Pomagaj" },
  { href: "/dashboard/donation-history", label: "Historia pomocy", icon: History },
  { href: "/dashboard/messages", label: "Wiadomości", icon: MessagesSquare, group: "Twoje konto" },
  { href: "/dashboard/profile", label: "Mój profil", icon: UserRound },
];

function currentNav(pathname) {
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/home")) return "/dashboard/home";
  if (pathname.startsWith("/dashboard/cars/add") || pathname.startsWith("/dashboard/pets/add")) return "/dashboard/pets/add";
  if (pathname.startsWith("/dashboard/cars")) return "/dashboard/pets";
  const match = [...NAV].sort((a, b) => b.href.length - a.href.length).find((item) => pathname.startsWith(item.href));
  return match?.href || "/dashboard/home";
}

export default function DashShell({ children }) {
  const pathname = usePathname() || "/dashboard";
  const { user } = useAuth();
  const active = currentNav(pathname);
  const current = NAV.find((item) => item.href === active);
  const [open, setOpen] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [palette, setPalette] = useState("coconut");
  const [mode, setMode] = useState("light");
  const name = user?.name || [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Twój profil";

  useEffect(() => {
    const saved = readAppearance();
    const root = document.documentElement;
    const paletteName = saved.palette || "coconut";
    const modeName = saved.mode || "light";
    root.dataset.palette = paletteName;
    root.dataset.mode = modeName;
    setPalette(paletteName);
    setMode(modeName);
    document.body.classList.add("dash-body");
    return () => {
      document.body.classList.remove("dash-body", "sidebar-open", "is-chat-view");
      delete document.body.dataset.view;
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("sidebar-open", open);
  }, [open]);

  useEffect(() => {
    setOpen(false);
    const view = pathname.startsWith("/dashboard/profile")
      ? "profile"
      : pathname.startsWith("/dashboard/messages")
        ? "messages"
        : pathname.startsWith("/dashboard/pets/add") || pathname.includes("/edit")
          ? "new"
          : pathname.startsWith("/dashboard/lost-found")
            ? "lost-found"
            : pathname.startsWith("/dashboard/pets") || pathname.startsWith("/dashboard/cars")
              ? "listings"
              : pathname.startsWith("/dashboard/food-pets")
                ? "donations"
                : pathname.startsWith("/dashboard/donation-history")
                  ? "history"
                  : "overview";
    document.body.dataset.view = view;
    document.body.classList.toggle("is-chat-view", view === "messages");
  }, [pathname]);

  const choose = (next) => {
    const value = { palette: next.palette || palette, mode: next.mode || mode };
    setPalette(value.palette);
    setMode(value.mode);
    applyAppearance(value);
  };

  let lastGroup = "";

  return (
    <>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" />
      <link rel="stylesheet" href="/design/appearance.css" />
      <link rel="stylesheet" href="/design/dashboard/dashboard.css" />
      <link rel="stylesheet" href="/design/dashboard/cards.css" />
      <link rel="stylesheet" href="/design/dashboard/listings.css" />
      <link rel="stylesheet" href="/design/dashboard/messages.css" />
      <link rel="stylesheet" href="/design/dashboard/profile.css" />
      <link rel="stylesheet" href="/design/dashboard/lost-found.css" />
      <link rel="stylesheet" href="/design/dashboard/animal-intake.css" />
      <link rel="stylesheet" href="/design/dashboard/dashboard-scale.css" />
      <link rel="stylesheet" href="/design/dashboard/bridge.css" />
      <a className="dash-skip" href="#dashboard-main">Przejdź do treści</a>
      <button className="sidebar-backdrop" type="button" aria-label="Zamknij menu" hidden={!open} onClick={() => setOpen(false)} />
      <aside className="dash-sidebar" id="dashboard-sidebar">
        <button className="icon-btn sidebar-close" type="button" aria-label="Zamknij menu panelu" onClick={() => setOpen(false)}>
          <X />
        </button>
        <Link className="dash-brand" href="/">rafraf<span>.</span></Link>
        <Link className="workspace-name" href="/dashboard/profile">
          <span className="avatar"><UserRound /></span>
          <span className="workspace-copy">
            <strong>{name}</strong>
            <small>{user?.email || "Uzupełnij profil"}</small>
          </span>
          <ChevronRight />
        </Link>
        <nav className="dash-nav" aria-label="Panel opiekuna">
          {NAV.map((item) => {
            const showGroup = item.group && item.group !== lastGroup;
            if (item.group) lastGroup = item.group;
            const Icon = item.icon;
            return (
              <Fragment key={item.href}>
                {showGroup ? <p className="nav-label">{item.group}</p> : null}
                <Link href={item.href} aria-current={active === item.href ? "page" : undefined}>
                  <Icon />
                  <span>{item.label}</span>
                </Link>
              </Fragment>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <Link className="site-return" href="/">
            <ArrowLeft />
            Wróć do RafRaf
          </Link>
        </div>
      </aside>
      <div className="dash-workspace">
        <header className="dash-topbar">
          <div className="topbar-inner">
            <div className="topbar-left">
              <button className="icon-btn sidebar-toggle" type="button" aria-label="Otwórz menu panelu" aria-expanded={open} onClick={() => setOpen(true)}>
                <Menu />
              </button>
              <Link href="/dashboard/home">Panel opiekuna</Link>
              <ChevronRight />
              <span>{current?.label || "Mój panel"}</span>
            </div>
            <div className="topbar-actions">
              <span className="header-guide" aria-hidden="true"><Compass /><span>Przewodnik</span></span>
              <button className="icon-btn" type="button" aria-label={mode === "dark" ? "Włącz tryb jasny" : "Włącz tryb ciemny"} onClick={() => choose({ mode: mode === "dark" ? "light" : "dark" })}>
                {mode === "dark" ? <Sun /> : <Moon />}
              </button>
              <div className="appearance-control">
                <button className="icon-button appearance-trigger" type="button" aria-label="Ustawienia wyglądu" aria-expanded={appearanceOpen} onClick={() => setAppearanceOpen((value) => !value)}>
                  <Palette />
                </button>
                <div className="appearance-panel" hidden={!appearanceOpen}>
                  <div className="appearance-panel-title">
                    <span>Wygląd strony</span>
                    <button className="icon-button" type="button" aria-label="Zamknij" onClick={() => setAppearanceOpen(false)}><X /></button>
                  </div>
                  <p className="appearance-label">Kolory natury</p>
                  <div className="palette-picker">
                    {[
                      ["coconut", "Kokos", "Krem i ciepły brąz"],
                      ["coast", "Wybrzeże", "Piasek i głęboki turkus"],
                      ["forest", "Las", "Jasny kamień i mech"],
                    ].map(([id, label, hint]) => (
                      <button key={id} type="button" aria-pressed={palette === id} onClick={() => choose({ palette: id })}>
                        <span className={`palette-dot ${id}`} />
                        <span>{label}<small>{hint}</small></span>
                        <Check />
                      </button>
                    ))}
                  </div>
                  <p className="appearance-label">Tryb wyświetlania</p>
                  <div className="mode-picker">
                    <button type="button" aria-pressed={mode === "light"} onClick={() => choose({ mode: "light" })}><Sun /><span>Jasny</span></button>
                    <button type="button" aria-pressed={mode === "dark"} onClick={() => choose({ mode: "dark" })}><Moon /><span>Ciemny</span></button>
                  </div>
                </div>
              </div>
              <Link className="icon-btn topbar-messages" href="/dashboard/messages" aria-label="Wiadomości"><MessagesSquare /></Link>
              <Link className="topbar-profile" href="/dashboard/profile" aria-label="Mój profil"><span className="avatar"><UserRound /></span></Link>
            </div>
          </div>
        </header>
        <main className="dash-main" id="dashboard-main">{children}</main>
      </div>
    </>
  );
}
