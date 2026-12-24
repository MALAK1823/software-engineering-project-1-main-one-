"use client";

import { useCallback, useEffect, useState } from "react";
import { RN } from "@/data/demo";
import { Head, Tbl } from "@/components/ui/Bits";
import { useDemo } from "@/lib/store";
import { apiFetch } from "@/lib/api-client";

type U = { id: string; name: string; email: string; role: keyof typeof RN; status: "active" | "inactive" };

export default function UsersPage() {
  const { go, toast } = useDemo();
  const [items, setItems] = useState<U[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<{ users: U[] }>("/api/users");
    if (!res.ok) setError(res.error.message); else { setItems(res.data.users); setError(null); }
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const toggle = async (u: U) => {
    const next = u.status === "active" ? "inactive" : "active";
    const res = await apiFetch<{ user: U }>(`/api/users/${u.id}`, { method: "PATCH", body: JSON.stringify({ status: next }) });
    if (!res.ok) { toast(res.error.message, true); return; }
    toast(next === "active" ? "Compte activé." : "Compte désactivé.");
    await load();
  };

  return (
    <>
      <Head title="Utilisateurs" sub="Comptes des employés BK FIRE" action={<button className="bp" onClick={() => go("newuser")}>+ Ajouter un utilisateur</button>} />
      <div className="card">
        {loading ? <div className="empty">Chargement…</div> : null}
        {error ? <div className="empty" style={{ color: "var(--er)" }}>{error}</div> : null}
        {!loading && !error ? (
          <Tbl
            h={["Nom", "E-mail", "Rôle", "Statut", "Action"]}
            rows={items.map((u) => ({
              c: [
                <b key="n">{u.name}</b>,
                u.email,
                RN[u.role] || u.role,
                u.status === "active" ? <span className="b s4" key="s">Actif</span> : <span className="b s3" key="s">Inactif</span>,
                <button key="a" onClick={() => void toggle(u)}>{u.status === "active" ? "Désactiver" : "Activer"}</button>,
              ],
            }))}
            empty="Aucun utilisateur."
          />
        ) : null}
      </div>
    </>
  );
}
