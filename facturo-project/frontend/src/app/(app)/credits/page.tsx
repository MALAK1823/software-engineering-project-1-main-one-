"use client";

import { useCallback, useEffect, useState } from "react";
import { useDemo } from "@/lib/store";
import { fmt, todayISO } from "@/data/demo";
import { Head, Tbl } from "@/components/ui/Bits";
import { Icon } from "@/components/ui/Icon";
import { Modal, ModalField } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api-client";

type Credit = { id: string; amount: number; reason: string | null; status: string; issueDate: string | null; createdAt: string; invoice: { id: string; publicNumber: string | null } };
type InvoiceOpt = { id: string; publicNumber: string | null; status: string; project: { name: string } };

export default function CreditsPage() {
  const { toast } = useDemo();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Credit[]>([]);
  const [invoices, setInvoices] = useState<InvoiceOpt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [c, i1, i2, i3] = await Promise.all([
      apiFetch<{ credits: Credit[] }>("/api/credits"),
      apiFetch<{ invoices: InvoiceOpt[] }>("/api/invoices?status=ISSUED"),
      apiFetch<{ invoices: InvoiceOpt[] }>("/api/invoices?status=VALIDATED"),
      apiFetch<{ invoices: InvoiceOpt[] }>("/api/invoices?status=PARTIALLY_PAID"),
    ]);
    if (!c.ok) setError(c.error.message); else setItems(c.data.credits);
    const all = [...(i1.ok?i1.data.invoices:[]),...(i2.ok?i2.data.invoices:[]),...(i3.ok?i3.data.invoices:[])];
    setInvoices(Array.from(new Map(all.map(x=>[x.id,x])).values()));
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const openModal = () => {
    if (!invoices.length) { toast("Aucune facture éligible disponible.", true); return; }
    setOpen(true);
  };

  return (
    <>
      <Head
        title="Avoirs"
        sub="Avoirs liés aux factures d&apos;origine"
        action={<button className="bp" onClick={openModal}><Icon name="plus" className="icon-sm" /> Créer un avoir</button>}
      />
      <div className="card">
        {loading ? <div className="empty">Chargement…</div> : null}
        {error ? <div className="empty" style={{ color: "var(--er)" }}>{error}</div> : null}
        {!loading && !error ? (
          <Tbl h={["Référence", "Facture d'origine", "Motif", "Montant", "Date"]} rows={items.map((c) => ({ c: [c.id.slice(-8).toUpperCase(), c.invoice?.publicNumber || c.invoice?.id?.slice(-6).toUpperCase() || "—", c.reason || "—", fmt(Number(c.amount)), c.issueDate ? new Date(c.issueDate).toLocaleDateString("fr-FR") : new Date(c.createdAt).toLocaleDateString("fr-FR")] }))} empty="Aucun avoir." />
        ) : null}
      </div>
      {open ? (
        <Modal
          title="Créer un avoir"
          onClose={() => (saving ? null : setOpen(false))}
          onSubmit={async (fd) => {
            setSaving(true);
            const res = await apiFetch<{ credit: any }>("/api/credits", { method: "POST", body: JSON.stringify({ invoiceId: String(fd.get("invoiceId") || ""), amount: Number(fd.get("amount")), issueDate: String(fd.get("date") || todayISO()), reason: String(fd.get("reason") || "") }) });
            setSaving(false);
            if (!res.ok) { toast(res.error.message, true); return; }
            toast("Avoir créé (brouillon).");
            setOpen(false);
            await load();
          }}
        >
          <label className="fmodal-field">Facture d&apos;origine
            <select name="invoiceId" required defaultValue="">
              <option value="" disabled>Choisir une facture</option>
              {invoices.map((i) => <option key={i.id} value={i.id}>{(i.publicNumber || i.id.slice(-6).toUpperCase())} — {i.project?.name || ""}</option>)}
            </select>
          </label>
          <ModalField label="Montant (DA)" name="amount" type="number" required min="0.01" step="0.01" />
          <ModalField label="Date" name="date" type="date" defaultValue={todayISO()} required />
          <label className="fmodal-field">Motif<textarea name="reason" required rows={3}></textarea></label>
        </Modal>
      ) : null}
    </>
  );
}
