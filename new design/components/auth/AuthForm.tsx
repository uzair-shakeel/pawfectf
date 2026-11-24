"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  HeartHandshake,
  House,
  PawPrint,
  UserRound,
} from "lucide-react";

const accountTypes = [
  {
    value: "Prywatny opiekun",
    label: "Jak masz na imię?",
    placeholder: "Twoje imię",
    icon: UserRound,
  },
  {
    value: "Fundacja",
    label: "Nazwa fundacji",
    placeholder: "Wpisz nazwę fundacji",
    icon: HeartHandshake,
  },
  {
    value: "Schronisko",
    label: "Nazwa schroniska",
    placeholder: "Wpisz nazwę schroniska",
    icon: House,
  },
  {
    value: "Dom tymczasowy",
    label: "Imię lub nazwa domu tymczasowego",
    placeholder: "Wpisz imię lub nazwę",
    icon: PawPrint,
  },
];

type Mode = "login" | "signup" | "forgot-password";

export function AuthForm({ mode }: { mode: Mode }) {
  const [type, setType] = useState(accountTypes[0].value);
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const selected = accountTypes.find((item) => item.value === type)!;
  const fields = [
    ...(mode === "signup"
      ? [
          {
            id: "name",
            label: selected.label,
            placeholder: selected.placeholder,
            type: "text",
            autoComplete:
              type === "Fundacja" || type === "Schronisko"
                ? "organization"
                : "name",
          },
        ]
      : []),
    {
      id: "email",
      label: "Adres e-mail",
      placeholder: "twoj@email.pl",
      type: "email",
      autoComplete: "email",
    },
    ...(mode !== "forgot-password"
      ? [
          {
            id: "password",
            label: "Hasło",
            placeholder:
              mode === "signup" ? "Utwórz hasło" : "Wpisz swoje hasło",
            type: "password",
            autoComplete:
              mode === "signup" ? "new-password" : "current-password",
          },
        ]
      : []),
    ...(mode === "signup"
      ? [
          {
            id: "confirm-password",
            label: "Powtórz hasło",
            placeholder: "Wpisz hasło ponownie",
            type: "password",
            autoComplete: "new-password",
          },
        ]
      : []),
  ];
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) || "");
    const issues: Record<string, string> = {};
    for (const field of fields)
      if (!value(field.id).trim()) issues[field.id] = "Uzupełnij to pole.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email")))
      issues.email = "Wpisz poprawny adres e-mail.";
    if (mode === "signup") {
      if (value("name").trim().length < 2)
        issues.name = "Wpisz imię lub nazwę (co najmniej 2 znaki).";
      if (value("password").length < 8)
        issues.password = "Hasło musi mieć co najmniej 8 znaków.";
      if (value("password") !== value("confirm-password"))
        issues["confirm-password"] = "Hasła muszą być takie same.";
    }
    setErrors(issues);
    setStatus("");
    if (Object.keys(issues).length) {
      (
        form.elements.namedItem(Object.keys(issues)[0]) as HTMLInputElement
      )?.focus();
      return;
    }
    if (mode === "forgot-password") {
      setStatus("Odzyskiwanie hasła przez e-mail nie jest jeszcze dostępne.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/auth/" + mode, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: value("email"),
          password: value("password"),
          ...(mode === "signup" ? { name: value("name"), type } : {}),
        }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Nie udało się zalogować.");
      const next = new URLSearchParams(window.location.search).get("returnTo");
      window.location.assign(
        next &&
          next.startsWith("/") &&
          !next.startsWith("//") &&
          !next.includes("\\")
          ? next
          : "/dashboard/",
      );
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "Sprawdź połączenie i spróbuj ponownie.",
      );
      setBusy(false);
    }
  }
  return (
    <form
      className="auth-form"
      id="auth-form"
      data-auth-mode={mode}
      noValidate
      onSubmit={submit}
    >
      {mode === "signup" && (
        <fieldset className="auth-account-types" disabled={busy}>
          <legend>Jakie konto chcesz założyć?</legend>
          <div className="auth-account-grid">
            {accountTypes.map(({ value, icon: Icon }) => (
              <label key={value} className="auth-account-option">
                <input
                  name="type"
                  type="radio"
                  value={value}
                  checked={value === type}
                  onChange={() => setType(value)}
                />
                <span className="auth-account-card">
                  <Icon aria-hidden="true" />
                  <span>{value}</span>
                  <Check className="auth-account-check" aria-hidden="true" />
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {fields.map((field) => (
        <div className="auth-field" key={field.id}>
          <label htmlFor={field.id}>{field.label}</label>
          <div className="auth-input-wrap">
            <input
              id={field.id}
              name={field.id}
              type={visible[field.id] ? "text" : field.type}
              autoComplete={field.autoComplete}
              placeholder={field.placeholder}
              required
              maxLength={
                field.id === "name"
                  ? 100
                  : field.type === "password"
                    ? 128
                    : 254
              }
              aria-invalid={!!errors[field.id]}
              aria-describedby={field.id + "-error"}
              onChange={() => {
                setErrors((previous) => ({ ...previous, [field.id]: "" }));
                setStatus("");
              }}
            />
            {field.type === "password" && (
              <button
                className="auth-password-toggle"
                type="button"
                aria-label={visible[field.id] ? "Ukryj hasło" : "Pokaż hasło"}
                aria-pressed={!!visible[field.id]}
                onClick={() =>
                  setVisible((previous) => ({
                    ...previous,
                    [field.id]: !previous[field.id],
                  }))
                }
              >
                {visible[field.id] ? (
                  <EyeOff aria-hidden="true" />
                ) : (
                  <Eye aria-hidden="true" />
                )}
              </button>
            )}
          </div>
          {field.id === "password" && mode === "signup" && (
            <p className="auth-field-hint">
              Minimum 8 znaków. Najlepiej użyj dłuższej frazy.
            </p>
          )}
          <p
            className="auth-error"
            id={field.id + "-error"}
            hidden={!errors[field.id]}
          >
            {errors[field.id]}
          </p>
        </div>
      ))}
      {mode === "login" && (
        <div className="auth-form-options">
          <a href="/forgot-password/">Nie pamiętasz hasła?</a>
        </div>
      )}
      <button className="auth-submit" type="submit" disabled={busy}>
        {busy
          ? "Proszę czekać…"
          : mode === "signup"
            ? "Utwórz konto"
            : mode === "login"
              ? "Zaloguj się"
              : "Wyślij link do zmiany hasła"}
        <ArrowRight aria-hidden="true" />
      </button>
      <p
        className="auth-status"
        id="auth-status"
        role="status"
        hidden={!status}
      >
        {status}
      </p>
    </form>
  );
}
