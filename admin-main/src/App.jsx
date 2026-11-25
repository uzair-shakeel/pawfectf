import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation, Link } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { ChevronRight, Menu, Moon, Palette, Sun, X, Check } from "lucide-react";

import Sidebar from "./components/shared/Sidebar";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Pets from "./pages/Pets";
import AdoptionRequests from "./pages/AdoptionRequests";
import LostFound from "./pages/LostFound";
import SettingsPage from "./pages/SettingsPage";
import FoodDonations from "./pages/FoodDonations";
import FoodPackages from "./pages/FoodPackages";
import FoodPetApprovals from "./pages/FoodPetApprovals";

const PAGE_TITLES = {
  "/": "Dashboard",
  "/users": "Users",
  "/pets": "Pets",
  "/adoption-requests": "Adoption requests",
  "/lost-found": "Lost & found",
  "/food-donations": "Food donations",
  "/food-packages": "Food packages",
  "/food-pet-approvals": "Pet approvals",
  "/settings": "Settings",
};

const PALETTES = [
  { id: "coconut", label: "Coconut", hint: "Cream and warm brown" },
  { id: "coast", label: "Coast", hint: "Sand and deep teal" },
  { id: "forest", label: "Forest", hint: "Stone and moss" },
];

function App() {
  const isLoggedIn = localStorage.getItem("adminLoggedIn") === "true";

  if (!isLoggedIn) {
    return (
      <>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <AdminToaster />
      </>
    );
  }

  return (
    <>
      <AdminShell />
      <AdminToaster />
    </>
  );
}

function AdminShell() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [mode, setMode] = useState(
    () => document.documentElement.dataset.mode || "light"
  );
  const [palette, setPalette] = useState(
    () => document.documentElement.dataset.palette || "coconut"
  );

  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    document.documentElement.dataset.palette = palette;
    localStorage.setItem("rafraf-mode", mode);
    localStorage.setItem("rafraf-palette", palette);
  }, [mode, palette]);

  useEffect(() => {
    setSidebarOpen(false);
    setAppearanceOpen(false);
  }, [location.pathname]);

  const title = PAGE_TITLES[location.pathname] || "Admin";

  return (
    <div className={`admin-shell${sidebarOpen ? " sidebar-open" : ""}`}>
      {sidebarOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="dash-workspace">
        <header className="dash-topbar">
          <div className="topbar-left">
            <button
              className="icon-btn sidebar-toggle"
              type="button"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu />
            </button>
            <Link to="/">Admin</Link>
            <ChevronRight className="crumb" />
            <span>{title}</span>
          </div>
          <div className="topbar-actions">
            <button
              className="icon-btn"
              type="button"
              aria-label={mode === "dark" ? "Switch to light" : "Switch to dark"}
              onClick={() => setMode((m) => (m === "dark" ? "light" : "dark"))}
            >
              {mode === "dark" ? <Sun /> : <Moon />}
            </button>
            <div className="appearance-control">
              <button
                className="icon-btn"
                type="button"
                aria-label="Appearance"
                aria-expanded={appearanceOpen}
                onClick={() => setAppearanceOpen((v) => !v)}
              >
                <Palette />
              </button>
              {appearanceOpen && (
                <div className="appearance-panel">
                  <div className="appearance-panel-title">
                    <span>Appearance</span>
                    <button
                      className="icon-btn"
                      type="button"
                      aria-label="Close appearance"
                      onClick={() => setAppearanceOpen(false)}
                    >
                      <X />
                    </button>
                  </div>
                  <p className="appearance-label">Nature colors</p>
                  <div className="palette-picker" role="group" aria-label="Color palette">
                    {PALETTES.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        data-palette-option={item.id}
                        aria-pressed={palette === item.id}
                        onClick={() => setPalette(item.id)}
                      >
                        <span className={`palette-dot ${item.id === "coconut" ? "" : item.id}`} />
                        <span>
                          {item.label}
                          <small>{item.hint}</small>
                        </span>
                        <Check className="check" />
                      </button>
                    ))}
                  </div>
                  <p className="appearance-label">Display mode</p>
                  <div className="mode-picker" role="group" aria-label="Display mode">
                    <button
                      type="button"
                      aria-pressed={mode === "light"}
                      onClick={() => setMode("light")}
                    >
                      <Sun />
                      <span>Light</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={mode === "dark"}
                      onClick={() => setMode("dark")}
                    >
                      <Moon />
                      <span>Dark</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="dash-main">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/users" element={<Users />} />
            <Route path="/pets" element={<Pets />} />
            <Route path="/adoption-requests" element={<AdoptionRequests />} />
            <Route path="/lost-found" element={<LostFound />} />
            <Route path="/food-donations" element={<FoodDonations />} />
            <Route path="/food-packages" element={<FoodPackages />} />
            <Route path="/food-pet-approvals" element={<FoodPetApprovals />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function AdminToaster() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: "#fffcf7",
          color: "#382a22",
          border: "1px solid #d9cec0",
        },
      }}
    />
  );
}

export default App;
