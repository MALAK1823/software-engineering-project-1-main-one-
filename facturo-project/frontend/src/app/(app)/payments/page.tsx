"use client";

import { useEffect, useState } from "react";
import { useDemo } from "@/lib/store";
import { fmt } from "@/data/demo";
import { B, Head, Tbl } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";

type Payment = { id: string; amount: number; paidAt: string; method: string; reference: string | null; invoice: { id: string; publicNumber: string | null; status: string; project: { name: string }; client: { name: string } } };
const labels: Record<string,string> = { DRAFT:"Brouillon",PENDING_VALIDATION:"En attente de validation",VALIDATED:"Validée",REJECTED:"Rejetée",ISSUED:"Émise",PARTIALLY_PAID:"Partiellement payée",PAID:"Payée",CANCELLED:"Annulée" };
const methodLabel: Record<string,string> = { BANK_TRANSFER:"Virement", CHECK:"Chèque", CASH:"Espèces", OTHER:"Autre" };

export default function PaymentsPage() {
  const { user, go } = useDemo();
  const [items, setItems] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { (async () => { const res = await apiFetch<{ payments: Payment[] }>("/api/payments"); if (!res.ok) setError(res.error.message); else setItems(res.data.payments); setLoading(false); })(); }, []);
  if (!user) return null;

  return (
    <>
      <Head
        title="Règlements"
        sub="Paiements reçus hors plateforme"
        action={user.r === "prep" ? <button className="bp" onClick={() => go("pay")}>+ Enregistrer un règlement</button> : null}
      />
      <div className="card">
        {loading ? <div className="empty">Chargement…</div> : null}
        {error ? <div className="empty" style={{ color: "var(--er)" }}>{error}</div> : null}
        {!loading && !error ? (
          <Tbl
            h={["Facture", "Projet", "Montant", "Statut facture"]}
            rows={items.map((p) => ({ go: () => go("invoice", p.invoice.id), c: [p.invoice.publicNumber || p.invoice.id.slice(-6).toUpperCase(), p.invoice.project?.name || "—", fmt(Number(p.amount)), <B key="st" st={labels[p.invoice.status] || p.invoice.status} />] }))}
            empty="Aucun règlement enregistré."
          />
        ) : null}
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <h2>Historique des versements</h2>
        <Tbl h={["Date", "Facture", "Mode", "Montant"]} rows={items.map((x) => ({ c: [new Date(x.paidAt).toLocaleDateString("fr-FR"), x.invoice.publicNumber || x.invoice.id.slice(-6).toUpperCase(), methodLabel[x.method] || x.method, fmt(Number(x.amount))] }))} empty="Aucun versement." />
      </div>
    </>
  );
}
