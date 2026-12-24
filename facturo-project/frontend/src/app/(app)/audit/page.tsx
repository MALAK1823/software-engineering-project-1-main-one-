"use client";

import { useEffect, useState } from "react";
import { Head } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";

type Log = { id: string; actorEmail: string | null; actorRole: string | null; action: string; entityType: string; entityId: string | null; summary: string; createdAt: string };

export default function AuditPage() {
  const [items, setItems] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { (async () => {
    const res = await apiFetch<{ logs: Log[] }>("/api/audit?limit=100");
    if (!res.ok) setError(res.error.message); else setItems(res.data.logs);
    setLoading(false);
  })(); }, []);

  return (
    <>
      <Head title="Historique des activités" />
      <div className="card">
        {loading ? <div className="empty">Chargement…</div> : null}
        {error ? <div className="empty" style={{ color: "var(--er)" }}>{error}</div> : null}
        {!loading && !error && !items.length ? <div className="empty">Aucune activité enregistrée.</div> : null}
        {!loading && !error && items.map((l) => (
          <div className="row" key={l.id}>
            <span><b>{l.actorEmail || "Système"}</b> — {l.summary}</span>
            <span className="mu sm">{new Date(l.createdAt).toLocaleString("fr-FR")}</span>
          </div>
        ))}
      </div>
    </>
  );
}
