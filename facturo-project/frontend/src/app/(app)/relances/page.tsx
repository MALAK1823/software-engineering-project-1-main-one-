"use client";

import { useCallback, useEffect, useState } from "react";
import { useDemo } from "@/lib/store";
import { fmt } from "@/data/demo";
import { Head, Tbl } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";

type Inv = { id: string; publicNumber: string | null; status: string; dueDate: string | null; netToPay: number; paidAmount?: number; outstandingAmount?: number; project: { name: string } };
type Reminder = { id: string; kind: string; periodKey: string; note: string | null; createdAt: string; invoice: { id: string; publicNumber: string | null; project: { name: string } }; createdBy: { name: string } | null };

function daysOverdue(dueDate?: string | null) {
  if (!dueDate) return 0;
  const d = new Date(dueDate);
  if (Number.isNaN(d.getTime())) return 0;
  const today = new Date(); today.setHours(0,0,0,0); d.setHours(0,0,0,0);
  return Math.max(0, Math.floor((today.getTime() - d.getTime()) / 86400000));
}

export default function RemindersPage() {
  const { toast } = useDemo();
  const [items, setItems] = useState<Inv[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [a,b, r] = await Promise.all([
      apiFetch<{ invoices: Inv[] }>("/api/invoices?status=ISSUED"),
      apiFetch<{ invoices: Inv[] }>("/api/invoices?status=PARTIALLY_PAID"),
      apiFetch<{ reminders: Reminder[] }>("/api/reminders"),
    ]);
    const all = [...(a.ok?a.data.invoices:[]), ...(b.ok?b.data.invoices:[])];
    if (!a.ok && !b.ok) setError(a.ok ? "" : a.error.message); else setError(null);
    if (r.ok) setReminders(r.data.reminders);
    setItems(all);
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const mark = async (id: string) => {
    const res = await apiFetch<{ reminder: Reminder }>("/api/reminders/mark", { method: "POST", body: JSON.stringify({ invoiceId: id }) });
    if (!res.ok) { toast(res.error.message, true); return; }
    toast("Relance enregistrée.");
    await load();
  };

  const today = new Date();
  const soon = items.filter((i) => {
    if (!i.dueDate) return false;
    const d = new Date(i.dueDate); d.setHours(0,0,0,0);
    const t = new Date(today.toDateString());
    const diff = Math.ceil((d.getTime() - t.getTime()) / 86400000);
    return diff >= 0 && diff <= 7;
  });
  const late = items.filter((i) => daysOverdue(i.dueDate) > 0);

  const actionBtn = (id: string) => (
    <button onClick={(e) => { e.stopPropagation(); void mark(id); }}>Marquer comme relancée</button>
  );

  return (
    <>
      <Head title="Relances" sub="Factures à échéance et factures en retard" />
      {loading ? <div className="card"><div className="empty">Chargement…</div></div> : null}
      {error ? <div className="card"><div className="empty" style={{ color: "var(--er)" }}>{error}</div></div> : null}
      {!loading && !error ? (
        <>
          <div className="grid two">
            <div className="card">
              <h2>À échéance prochainement ({soon.length})</h2>
              <Tbl h={["Facture", "Projet", "Échéance", "Net à payer", "Action"]} rows={soon.map((i) => ({ c: [i.publicNumber || i.id.slice(-6).toUpperCase(), i.project?.name || "—", i.dueDate ? new Date(i.dueDate).toLocaleDateString("fr-FR") : "—", fmt(Number(i.netToPay)), actionBtn(i.id)] }))} empty="Aucune facture à échéance proche." />
            </div>
            <div className="card">
              <h2>En retard ({late.length})</h2>
              <Tbl h={["Facture", "Projet", "Retard", "Net à payer", "Action"]} rows={late.map((i) => ({ c: [i.publicNumber || i.id.slice(-6).toUpperCase(), i.project?.name || "—", daysOverdue(i.dueDate) + " j", fmt(Number(i.netToPay)), actionBtn(i.id)] }))} empty="Aucune facture en retard." />
            </div>
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <h2>Historique des relances</h2>
            <Tbl h={["Date", "Facture", "Projet", "Par", "Type"]} rows={reminders.map((r) => ({ c: [new Date(r.createdAt).toLocaleString("fr-FR"), r.invoice?.publicNumber || r.invoice?.id?.slice(-6).toUpperCase() || "—", r.invoice?.project?.name || "—", r.createdBy?.name || "—", r.kind === "MANUAL" ? "Manuelle" : r.kind] }))} empty="Aucune relance enregistrée." />
            <p className="sm mu" style={{ marginTop: 8 }}>Les relances automatiques/canaux planifiés ne sont pas configurés (décision BK FIRE en attente).</p>
          </div>
        </>
      ) : null}
    </>
  );
}
