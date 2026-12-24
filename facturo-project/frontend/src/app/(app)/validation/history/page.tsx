"use client";

import { useEffect, useState } from "react";
import { Head } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";

type Inv = { id: string; publicNumber: string | null; status: string; statusLabel: string; updatedAt: string; project: { name: string }; rejectionReason: string | null };

export default function ValidationHistoryPage() {
  const [items, setItems] = useState<Inv[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { (async () => {
    // fetch validated + rejected + issued as history approximation
    const [v, r, i] = await Promise.all([
      apiFetch<{ invoices: Inv[] }>("/api/invoices?status=VALIDATED"),
      apiFetch<{ invoices: Inv[] }>("/api/invoices?status=REJECTED"),
      apiFetch<{ invoices: Inv[] }>("/api/invoices?status=ISSUED"),
    ]);
    const all = [...(v.ok ? v.data.invoices : []), ...(r.ok ? r.data.invoices : []), ...(i.ok ? i.data.invoices : [])]
      .sort((a,b)=> new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    setItems(all); setLoading(false);
  })(); }, []);

  return (
    <>
      <Head title="Historique des validations" sub="Décisions traçables" />
      <div className="card">
        {loading ? <div className="empty">Chargement…</div> : null}
        {!loading && !items.length ? <div className="empty">Aucune décision enregistrée.</div> : null}
        {items.map((i) => (
          <div className="row" key={i.id}>
            <span><b>{i.publicNumber || i.id.slice(-6).toUpperCase()}</b> — {i.project?.name || "Projet"} — {i.statusLabel}{i.rejectionReason ? ` (${i.rejectionReason})` : ""}</span>
            <span className="mu">{new Date(i.updatedAt).toLocaleString("fr-FR")}</span>
          </div>
        ))}
      </div>
    </>
  );
}
