"use client";

import { useDemo } from "@/lib/store";
import { RN } from "@/data/demo";
import { Head } from "@/components/ui/Bits";

export default function ProfilePage() {
  const { user, logout } = useDemo();
  if (!user) return null;
  const u = user;
  return (
    <>
      <Head title="Mon profil" />
      <div className="card" style={{ maxWidth: 520 }}>
        {[
          ["Nom", u.n],
          ["E-mail", u.e],
          ["Téléphone", u.ph],
          ["Rôle", RN[u.r]],
        ].map((x) => (
          <div className="row" key={x[0]}>
            <span className="mu">{x[0]}</span>
            <span>{x[1]}</span>
          </div>
        ))}
        <p style={{ marginTop: 14 }}>
          <button onClick={() => logout()}>Se déconnecter</button>
        </p>
        <div className="note" style={{ marginTop: 14 }}>
          <b>Mot de passe</b>
          <p className="sm mu" style={{ marginTop: 6 }}>
            La modification autonome du mot de passe n&apos;est pas disponible dans cette version.
            Contactez un administrateur BK FIRE pour toute réinitialisation ou changement de mot de passe.
          </p>
        </div>
      </div>
    </>
  );
}
