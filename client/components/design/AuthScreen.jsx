"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, Eye, EyeOff, HeartHandshake, House, PawPrint, UserRound } from "lucide-react";
import { useAuth } from "../../lib/auth/AuthContext";
import DesignFrame from "./DesignFrame";
import { FavoritesProvider } from "./FavoritesContext";
import SiteHeader from "./SiteHeader";

const TYPES = [
  { value: "private", label: "Prywatny opiekun", ask: "Jak masz na imię?", placeholder: "Twoje imię", icon: UserRound },
  { value: "foundation", label: "Fundacja", ask: "Nazwa fundacji", placeholder: "Wpisz nazwę fundacji", icon: HeartHandshake },
  { value: "shelter", label: "Schronisko", ask: "Nazwa schroniska", placeholder: "Wpisz nazwę schroniska", icon: House },
  { value: "foster", label: "Dom tymczasowy", ask: "Imię lub nazwa domu tymczasowego", placeholder: "Wpisz imię lub nazwę", icon: PawPrint },
];

export default function AuthScreen({ mode = "login" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resetToken = searchParams.get("token") || "";
  const { signIn, signUp, verifyOTP, resendOTP, requestPasswordReset, resetPassword, loading } = useAuth();
  const [accountType, setAccountType] = useState(TYPES[0].value);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [otpStep, setOtpStep] = useState(false);
  const [userId, setUserId] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const otpRefs = useRef([]);
  const selected = TYPES.find((item) => item.value === accountType) || TYPES[0];

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") || "").trim();
    const password = String(data.get("password") || "");
    const confirm = String(data.get("confirm") || "");
    const name = String(data.get("name") || "").trim();

    if (mode === "forgot") {
      const result = await requestPasswordReset(email);
      if (result?.success) setStatus("Jeśli konto istnieje, wysłaliśmy link do zmiany hasła.");
      else setError(result?.error || "Nie udało się wysłać linku.");
      return;
    }

    if (mode === "reset") {
      const token = String(data.get("token") || resetToken);
      if (password !== confirm) {
        setError("Hasła nie są takie same.");
        return;
      }
      const result = await resetPassword(token, password);
      if (result?.success) router.push("/sign-in");
      else setError(result?.error || "Nie udało się zmienić hasła.");
      return;
    }

    if (mode === "signup") {
      if (password !== confirm) {
        setError("Hasła nie są takie same.");
        return;
      }
      const [firstName, ...rest] = name.split(" ");
      const result = await signUp({
        firstName: firstName || name,
        lastName: rest.join(" "),
        email,
        password,
        sellerType: accountType === "foundation" || accountType === "shelter" ? "company" : "private",
        accountType,
        termsAccepted: true,
        termsVersion: "v1",
      });
      if (result?.success && result.requiresOTP) {
        setUserId(result.userId);
        setOtpStep(true);
        setStatus("Wpisz kod wysłany na e-mail.");
        return;
      }
      if (result?.success) {
        router.push("/onboarding/seller-details");
        return;
      }
      setError(result?.error || "Nie udało się utworzyć konta.");
      return;
    }

    const result = await signIn({ email, password });
    if (result?.success) router.push("/dashboard/home");
    else setError(result?.error || "Nie udało się zalogować.");
  };

  const submitOtp = async (event) => {
    event.preventDefault();
    const result = await verifyOTP(userId, otp.join(""));
    if (result?.success) router.push("/onboarding/seller-details");
    else setError(result?.error || "Nieprawidłowy kod.");
  };

  return (
    <FavoritesProvider>
      <DesignFrame>
        <SiteHeader />
        <main id="main" className="auth-layout container">
          <section className="auth-story" aria-label="Znajdź przyjaciela">
            <img className="auth-story-image" src="/assets/adoption.jpg" alt="Kobieta przytulająca psa w parku" width="1024" height="1024" />
            <div className="auth-story-copy">
              <span className="auth-eyebrow"><PawPrint />Bliskość zaczyna się tutaj</span>
              <h2>Tu zaczyna się<br />Wasza historia.</h2>
              <p>Znajdź kogoś, kto będzie czekać<br />na Twój powrót.</p>
            </div>
          </section>
          <section className="auth-form-panel" aria-labelledby="auth-title">
            <nav className="auth-tabs" aria-label="Dostęp do konta">
              <Link href="/sign-in" aria-current={mode === "login" ? "page" : undefined}>Logowanie</Link>
              <Link href="/sign-up" aria-current={mode === "signup" ? "page" : undefined}>Rejestracja</Link>
            </nav>
            <h1 id="auth-title">
              {mode === "signup" ? "Załóż konto." : mode === "forgot" ? "Odzyskaj hasło." : mode === "reset" ? "Nowe hasło." : "Dobrze Cię widzieć."}
            </h1>
            <p className="auth-intro">
              {mode === "signup"
                ? "Jedno konto do adopcji, ogłoszeń i rozmów z opiekunami."
                : mode === "forgot"
                  ? "Podaj adres e-mail. Wyślemy link do ustawienia nowego hasła."
                  : mode === "reset"
                    ? "Wybierz nowe hasło do swojego konta."
                    : "Wróć do zwierzaków, które skradły Ci serce."}
            </p>
            {otpStep ? (
              <form className="auth-form" onSubmit={submitOtp}>
                <div className="auth-field">
                  <label>Kod z e-maila</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        ref={(node) => { otpRefs.current[index] = node; }}
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        aria-label={`Cyfra ${index + 1}`}
                        style={{ width: 52, height: 60, textAlign: "center", border: "1px solid var(--line)", borderRadius: 7, background: "var(--surface)", fontSize: 22 }}
                        onChange={(event) => {
                          const value = event.target.value.replace(/\D/g, "").slice(-1);
                          const next = [...otp];
                          next[index] = value;
                          setOtp(next);
                          if (value && otpRefs.current[index + 1]) otpRefs.current[index + 1].focus();
                        }}
                      />
                    ))}
                  </div>
                </div>
                {error ? <p className="auth-error">{error}</p> : null}
                {status ? <p className="auth-status">{status}</p> : null}
                <button className="auth-submit" type="submit" disabled={loading}>Potwierdź kod <ArrowRight /></button>
                <button className="text-button" type="button" onClick={() => resendOTP(userId)}>Wyślij kod ponownie</button>
              </form>
            ) : (
              <form className="auth-form" onSubmit={submit}>
                {mode === "signup" && (
                  <fieldset className="auth-account-types">
                    <legend>Kim jesteś?</legend>
                    <div className="auth-account-grid">
                      {TYPES.map((type) => {
                        const Icon = type.icon;
                        return (
                          <label key={type.value} className="auth-account-option">
                            <input type="radio" name="accountType" checked={accountType === type.value} onChange={() => setAccountType(type.value)} />
                            <Icon />
                            <span>{type.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                )}
                {mode === "signup" && (
                  <div className="auth-field">
                    <label htmlFor="name">{selected.ask}</label>
                    <div className="auth-input-wrap">
                      <input id="name" name="name" required placeholder={selected.placeholder} autoComplete="name" />
                    </div>
                  </div>
                )}
                {mode !== "reset" && (
                  <div className="auth-field">
                    <label htmlFor="email">Adres e-mail</label>
                    <div className="auth-input-wrap">
                      <input id="email" name="email" type="email" required placeholder="twoj@email.pl" autoComplete="email" />
                    </div>
                  </div>
                )}
                {mode === "reset" && <input type="hidden" name="token" value={resetToken} readOnly />}
                {mode !== "forgot" && (
                  <div className="auth-field">
                    <label htmlFor="password">{mode === "reset" ? "Nowe hasło" : "Hasło"}</label>
                    <div className="auth-input-wrap">
                      <input id="password" name="password" type={showPassword ? "text" : "password"} required minLength={6} placeholder={mode === "login" ? "Wpisz swoje hasło" : "Utwórz hasło"} autoComplete={mode === "login" ? "current-password" : "new-password"} />
                      <button className="auth-password-toggle" type="button" aria-label={showPassword ? "Ukryj hasło" : "Pokaż hasło"} onClick={() => setShowPassword((value) => !value)}>
                        {showPassword ? <EyeOff /> : <Eye />}
                      </button>
                    </div>
                  </div>
                )}
                {(mode === "signup" || mode === "reset") && (
                  <div className="auth-field">
                    <label htmlFor="confirm">Powtórz hasło</label>
                    <div className="auth-input-wrap">
                      <input id="confirm" name="confirm" type="password" required minLength={6} placeholder="Wpisz hasło ponownie" autoComplete="new-password" />
                    </div>
                  </div>
                )}
                {mode === "login" && (
                  <div className="auth-form-options">
                    <Link href="/forgot-password">Nie pamiętasz hasła?</Link>
                  </div>
                )}
                {error ? <p className="auth-error">{error}</p> : null}
                {status ? <p className="auth-status">{status}</p> : null}
                <button className="auth-submit" type="submit" disabled={loading}>
                  {mode === "signup" ? "Utwórz konto" : mode === "forgot" ? "Wyślij link" : mode === "reset" ? "Zapisz hasło" : "Zaloguj się"}
                  <ArrowRight />
                </button>
              </form>
            )}
            <p className="auth-switch">
              {mode === "signup" ? "Masz już konto? " : "Nie masz jeszcze konta? "}
              <Link href={mode === "signup" ? "/sign-in" : "/sign-up"}>
                {mode === "signup" ? "Zaloguj się" : "Załóż konto"}
                <ArrowUpRight />
              </Link>
            </p>
          </section>
        </main>
        <footer className="auth-page-footer container">
          <span>© 2026 RafRaf</span>
          <span>Pomagamy zwierzętom znaleźć dom.</span>
        </footer>
      </DesignFrame>
    </FavoritesProvider>
  );
}
