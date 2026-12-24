"use client";

import { useState } from "react";
import { useDemo } from "@/lib/store";
import { RN, type Role } from "@/data/demo";
import { Head } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";

export default function NewUserPage() {
  const { toast, go } = useDemo();
  const [nu, setNu] = useState("");
  const [ne, setNe] = useState("");
  const [np, setNp] = useState("");
  const [nr, setNr] = useState<Role>("prep");
  const [pw, setPw] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    const res = await apiFetch<{ user: { id: string } }>("/api/users", {
      method: "POST",
      body: JSON.stringify({ name: nu, email: ne, phone: np || null, role: nr, password: pw }),
    });
    setSaving(false);
    if (!res.ok) { toast(res.error.message, true); return; }
    toast("Compte créé.");
    go("users");
  };

  return (
    <>
      <Head title="Ajouter un utilisateur" />
      <div className="card" style={{ maxWidth: 520 }}>
        <div className="f">
          <label>Nom complet</label>
          <input id="nu" value={nu} onChange={(e) => setNu(e.target.value)} />
        </div>
        <div className="f">
          <label>E-mail professionnel</label>
          <input id="ne" value={ne} onChange={(e) => setNe(e.target.value)} />
        </div>
        <div className="f">
          <label>Téléphone</label>
          <input id="np" value={np} onChange={(e) => setNp(e.target.value)} />
        </div>
        <div className="f">
          <label>Rôle attribué</label>
          <select id="nr" value={nr} onChange={(e) => setNr(e.target.value as Role)}>
            {(Object.keys(RN) as Role[]).map((k) => (
              <option key={k} value={k}>
                {RN[k]}
              </option>
            ))}
          </select>
        </div>
        <div className="f">
          <label>Mot de passe initial (min. 8 caractères)</label>
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} />
        </div>
        <p className="sm mu">La matrice de permissions détaillée reste en attente de validation BK FIRE. Le rôle attribué applique le mapping provisoire actuel.</p>
        <button className="bp" disabled={saving} onClick={submit}>
          {saving ? "Création..." : "Créer le compte"}
        </button>
      </div>
    </>
  );
}
