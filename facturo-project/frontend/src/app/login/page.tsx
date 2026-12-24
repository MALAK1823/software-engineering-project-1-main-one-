"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useDemo } from "@/lib/store";
import { RN } from "@/data/demo";
import { Icon } from "@/components/ui/Icon";

const DEV_USERS = [
  { email: "responsable@bkfire.dz", role: "resp" as const },
  { email: "preparateur@bkfire.dz", role: "prep" as const },
  { email: "validateur@bkfire.dz", role: "val" as const },
  { email: "chantier@bkfire.dz", role: "chan" as const },
  { email: "admin@bkfire.dz", role: "adm" as const },
];

const SHOW_DEMO_SELECTOR = process.env.NODE_ENV === "development";
const DEMO_AUTOFILL_PASSWORD = process.env.NODE_ENV === "development" ? (process.env.NEXT_PUBLIC_DEMO_PASSWORD ?? "") : "";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useDemo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demo, setDemo] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const err = await login(email, password);
      if (err) {
        setError(err);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-brand">
        <div className="auth-brand-inner">
          <div className="auth-brand-kicker">FACTURO / BK FIRE</div>
          <div className="auth-brand-copy">
            <span className="auth-accent"></span>
            <h1>
              Votre activité,
              <br />
              sous contrôle.
            </h1>
            <p>
              Clients, projets, factures et règlements.
              <br />
              Toute la gestion de BK FIRE, dans un seul espace.
            </p>
          </div>
          <div className="auth-benefits">
            <div className="auth-benefits-title">UNE GESTION PLUS SIMPLE AU QUOTIDIEN</div>
            <p>
              <Icon name="file-text" /> <span>Préparez vos situations et vos factures.</span>
            </p>
            <p>
              <Icon name="check-circle" /> <span>Faites valider chaque document.</span>
            </p>
            <p>
              <Icon name="wallet" /> <span>Suivez vos règlements et avances.</span>
            </p>
          </div>
          <div className="auth-brand-foot">
            <Icon name="shield-check" /> <span>Espace interne sécurisé réservé aux employés BK FIRE</span>
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-form-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="auth-logo"
            src="/facturo-official-logo.png"
            alt="Facturo - Invoice Management Platform"
          />
          <a
            className="auth-back"
            href="/"
            onClick={(e) => {
              e.preventDefault();
              router.push("/");
            }}
          >
            <Icon name="arrow-left" /> Retour à l&apos;accueil
          </a>
          <div className="auth-heading">
            <h2>Bienvenue sur Facturo</h2>
            <p>Connectez-vous à votre espace professionnel.</p>
          </div>
          {error ? (
            <div className="auth-error" role="alert">
              <Icon name="alert-circle" /> {error}
            </div>
          ) : null}
          <form className="auth-form" onSubmit={submit}>
            <label htmlFor="em">Adresse e-mail</label>
            <input
              id="em"
              type="email"
              autoComplete="username"
              placeholder="prenom@bkfire.dz"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <label htmlFor="pw">Mot de passe</label>
            <div className="auth-password">
              <input
                id="pw"
                type={showPw ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Saisissez votre mot de passe"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                className="auth-eye"
                type="button"
                aria-label={showPw ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                title={showPw ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                onClick={() => setShowPw((v) => !v)}
              >
                <Icon name={showPw ? "eye-off" : "eye"} />
              </button>
            </div>
            <div className="auth-options">
              <label className="auth-remember">
                <input
                  type="checkbox"
                  id="remember"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />{" "}
                <span>Se souvenir de moi</span>
              </label>
              <a
                href="/forgot-password"
                onClick={(e) => {
                  e.preventDefault();
                  router.push("/forgot-password");
                }}
              >
                Mot de passe oublié ?
              </a>
            </div>
            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? "Connexion..." : "Se connecter"} <span>→</span>
            </button>
          </form>
          <div className="auth-secure">
            <Icon name="shield-check" /> Connexion professionnelle
          </div>
          {SHOW_DEMO_SELECTOR ? (
            <div className="auth-demo">
              <div className="auth-demo-title">ENVIRONNEMENT DE DÉMONSTRATION</div>
              <p>
                Comptes de développement — saisissez le mot de passe configuré localement.
              </p>
              <select
                aria-label="Choisir un compte de démonstration"
                value={demo}
                onChange={(e) => {
                  const value = e.target.value;
                  setDemo(value);
                  setEmail(value);
                  setPassword(value ? DEMO_AUTOFILL_PASSWORD : "");
                }}
              >
                <option value="">Choisir un compte de démonstration</option>
                {DEV_USERS.map((u) => (
                  <option key={u.email} value={u.email}>
                    {RN[u.role]}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
          <div className="auth-copyright">© 2026 BK FIRE — Facturo</div>
        </div>
      </section>
    </main>
  );
}
