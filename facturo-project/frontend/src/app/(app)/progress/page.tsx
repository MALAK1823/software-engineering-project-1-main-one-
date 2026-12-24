"use client";

import { useEffect, useState } from "react";
import { useDemo } from "@/lib/store";
import { Head, Prog } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";

type Project = { id: string; name: string; location: string | null; progressPct: number; contractType: string | null };

export default function ProgressPage() {
  const { user } = useDemo();
  const [items, setItems] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const res = await apiFetch<{ projects: Project[] }>("/api/projects");
      if (!res.ok) setError(res.error.message); else setItems(res.data.projects);
      setLoading(false);
    })();
  }, []);

  if (!user) return null;
  return (
    <>
      <Head title="Avancement des travaux" />
      <div className="card">
        {loading ? <div className="empty">Chargement…</div> : null}
        {error ? <div className="empty" style={{ color: "var(--er)" }}>{error}</div> : null}
        {!loading && !error && items.length === 0 ? <div className="empty">Aucun projet.</div> : null}
        {!loading && !error && items.map((p) => (
          <div className="row" key={p.id}>
            <span>
              <b>{p.name}</b>
              <br />
              <span className="mu sm">{p.location || "—"} · {p.contractType || "Projet"}</span>
            </span>
            <Prog p={Number(p.progressPct || 0)} />
          </div>
        ))}
      </div>
    </>
  );
}
