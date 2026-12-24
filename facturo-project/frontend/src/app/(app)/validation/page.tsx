"use client";

import { useEffect, useState } from "react";
import { useDemo } from "@/lib/store";
import { fmt } from "@/data/demo";
import { Head } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";

type Inv = { id: string; publicNumber: string | null; statusLabel: string; netToPay: number; createdAt: string; project: { name: string } };

export default function ValidationPage() {
  const { go } = useDemo();
  const [items, setItems] = useState<Inv[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { (async () => {
    const res = await apiFetch<{ invoices: Inv[] }>("/api/invoices?status=PENDING_VALIDATION");
    if (!res.ok) setError(res.error.message); else setItems(res.data.invoices);
    setLoading(false);
  })(); }, []);

  return (
    <>
      <Head title="Factures à valider" sub="Contrôlez les factures soumises par les préparateurs." />
      <div className="card validation-queue-card">
        <div className="validation-queue-intro">
          <div>
            <h2>File de validation</h2>
            <p className="mu sm">Seules les factures au statut « En attente de validation » nécessitent une décision.</p>
          </div>
          <span className="validation-count">{items.length} à traiter</span>
        </div>
        {loading ? <div className="empty">Chargement…</div> : null}
        {error ? <div className="empty" style={{ color: "var(--er)" }}>{error}</div> : null}
        {!loading && !error && items.length ? (
          <div className="validation-queue">
            {items.map((i) => (
              <article className="validation-queue-row" key={i.id}>
                <div className="validation-queue-main">
                  <strong>{i.publicNumber || `Brouillon ${i.id.slice(-6).toUpperCase()}`}</strong>
                  <span>{i.project?.name || "Projet"}</span>
                  <small>Soumise le {new Date(i.createdAt).toLocaleDateString("fr-FR")}</small>
                </div>
                <div className="validation-queue-total">
                  <strong>{fmt(Number(i.netToPay))}</strong>
                  <span className="validation-pending-tag">En attente de validation</span>
                </div>
                <button className="bp" type="button" onClick={() => go("invoice", i.id)}>Examiner et décider →</button>
              </article>
            ))}
          </div>
        ) : null}
        {!loading && !error && !items.length ? (
          <div className="validation-empty">
            <div className="validation-empty-icon">✓</div>
            <h3>Aucune facture en attente</h3>
            <p>Les factures soumises par les préparateurs apparaîtront ici. Ouvrez une facture pour contrôler ses informations puis l&apos;approuver ou la rejeter.</p>
          </div>
        ) : null}
      </div>
    </>
  );
}
