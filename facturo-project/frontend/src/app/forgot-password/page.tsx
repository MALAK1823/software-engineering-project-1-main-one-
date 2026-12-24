"use client";

import { useRouter } from "next/navigation";

export default function ForgotPasswordPage() {
  const router = useRouter();

  return (
    <div className="lg">
      <div className="card">
        <h1>Mot de passe oublié</h1>
        <p className="mu">
          La réinitialisation automatique du mot de passe n&apos;est pas encore disponible dans cet environnement.
          Contactez un administrateur BK FIRE pour réinitialiser votre accès.
        </p>
        <div className="alert" style={{ marginTop: 12 }}>
          Aucun e-mail de réinitialisation n&apos;est envoyé par cette page.
        </div>
        <p style={{ marginTop: 12 }}>
          <a
            className="bl"
            style={{ cursor: "pointer" }}
            href="/login"
            onClick={(e) => {
              e.preventDefault();
              router.push("/login");
            }}
          >
            ← Retour à la connexion
          </a>
        </p>
      </div>
    </div>
  );
}
