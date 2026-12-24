"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useDemo } from "@/lib/store";
import { fmt, todayISO } from "@/data/demo";
import { Head } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";

type InvoiceOpt = { id: string; publicNumber: string | null; netToPay: number; outstandingAmount?: number; status: string; project: { name: string } };

export default function NewPaymentPage() {
  const { toast } = useDemo();
  const router = useRouter();
  const search = useSearchParams();
  const pre = search.get("invoice") || "";
  const [invoices, setInvoices] = useState<InvoiceOpt[]>([]);
  const [pi, setPi] = useState(pre);
  const [pa, setPa] = useState("");
  const [mode, setMode] = useState("BANK_TRANSFER");
  const [date, setDate] = useState(todayISO());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => { (async () => {
    // fetch issued/partially paid/validated invoices
    const [i1,i2,i3] = await Promise.all([
      apiFetch<{ invoices: InvoiceOpt[] }>("/api/invoices?status=ISSUED"),
      apiFetch<{ invoices: InvoiceOpt[] }>("/api/invoices?status=PARTIALLY_PAID"),
      apiFetch<{ invoices: InvoiceOpt[] }>("/api/invoices?status=VALIDATED"),
    ]);
    const all = [...(i1.ok?i1.data.invoices:[]),...(i2.ok?i2.data.invoices:[]),...(i3.ok?i3.data.invoices:[])];
    // de-dup
    const uniq = Array.from(new Map(all.map(x=>[x.id,x])).values());
    setInvoices(uniq);
    if (!pre && uniq[0]) setPi(uniq[0].id);
    setLoading(false);
  })(); }, [pre]);

  const submit = async () => {
    setSaving(true);
    const res = await apiFetch<{ payment: any }>("/api/payments", { method: "POST", body: JSON.stringify({ invoiceId: pi, amount: Number(pa), paidAt: date, method: mode }) });
    setSaving(false);
    if (!res.ok) { toast(res.error.message, true); return; }
    toast("Règlement enregistré.");
    router.push("/payments");
  };

  return (
    <>
      <Head title="Enregistrer un règlement" sub="Le paiement a été reçu en dehors de Facturo" />
      <div className="card" style={{ maxWidth: 520 }}>
        {loading ? <div className="empty">Chargement…</div> : null}
        {!loading ? (
          <>
            <div className="f">
              <label>Facture</label>
              <select id="pi" value={pi} onChange={(e) => setPi(e.target.value)}>
                <option value="" disabled>Choisir une facture</option>
                {invoices.map((i) => (
                  <option key={i.id} value={i.id}>{(i.publicNumber || i.id.slice(-6).toUpperCase())} — {i.project?.name || ""} — net {fmt(Number(i.netToPay))}</option>
                ))}
              </select>
            </div>
            <div className="f">
              <label>Montant reçu (DA)</label>
              <input id="pa" type="number" min={1} step="0.01" value={pa} onChange={(e) => setPa(e.target.value)} />
            </div>
            <div className="f">
              <label>Mode</label>
              <select id="paymode" value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="BANK_TRANSFER">Virement</option>
                <option value="CHECK">Chèque</option>
                <option value="CASH">Espèces</option>
                <option value="OTHER">Autre</option>
              </select>
            </div>
            <div className="f">
              <label>Date</label>
              <input id="paydate" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <button className="bp" disabled={saving || !pi || !(Number(pa) > 0)} onClick={submit}>{saving ? "Enregistrement..." : "Enregistrer"}</button>
          </>
        ) : null}
      </div>
    </>
  );
}
