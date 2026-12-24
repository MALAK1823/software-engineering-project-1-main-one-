"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDemo } from "@/lib/store";
import { Head, Tbl } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";

type Line = { id: string; designation: string; quantity: number; unitPrice: number; total: number; unit: string | null };
type History = { id: string; fromStatus: string | null; toStatus: string; reason: string | null; createdAt: string; actorId: string | null };
type Payment = { id: string; amount: number; paidAt: string; method: string; reference: string | null };
type Credit = { id: string; amount: number; reason: string | null; createdAt: string };
type Invoice = {
  id: string; publicNumber: string | null; type: string; status: string; statusLabel: string;
  client: { name: string }; project: { name: string };
  issueDate: string | null; dueDate: string | null; object: string | null; notes: string | null;
  subtotalHt: number; discountAmount: number; netHt: number; tvaAmount: number; totalTtc: number; netToPay: number;
  paidAmount: number; creditedAmount: number; outstandingAmount: number;
  advanceRecoveryAmount: number | null; tvaRate: number | null;
  lines: Line[]; statusHistory: History[]; rejectionReason: string | null;
  payments?: Payment[]; creditNotes?: Credit[];
};

const STEPS = ["DRAFT", "PENDING_VALIDATION", "VALIDATED", "ISSUED", "PARTIALLY_PAID", "PAID"];
const labels: Record<string, string> = { DRAFT: "Brouillon", PENDING_VALIDATION: "En attente de validation", VALIDATED: "Validée", REJECTED: "Rejetée", ISSUED: "Émise", PARTIALLY_PAID: "Partiellement payée", PAID: "Payée", CANCELLED: "Annulée" };
function fmt(v: number) { return new Intl.NumberFormat("fr-DZ", { maximumFractionDigits: 2 }).format(v || 0) + " DA"; }
function d(v?: string | null) { return v ? new Date(v).toLocaleDateString("fr-FR") : "—"; }

export default function InvoiceDetailPage({ params }: { params: { id: string } }) {
  const { user, go, toast } = useDemo();
  const router = useRouter();
  const [inv, setInv] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [why, setWhy] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<{ invoice: Invoice }>(`/api/invoices/${params.id}`);
    if (!res.ok) setError(res.error.message); else { setInv(res.data.invoice); setError(null); }
    setLoading(false);
  }, [params.id]);
  useEffect(() => { void load(); }, [load]);

  const act = async (action: "SUBMIT" | "APPROVE" | "REJECT" | "ISSUE") => {
    if (!inv) return;
    if (action === "REJECT" && !why.trim()) { toast("Le motif de rejet est obligatoire.", true); return; }
    setBusy(true);
    const res = await apiFetch<{ invoice: Invoice }>(`/api/invoices/${inv.id}/status`, { method: "POST", body: JSON.stringify({ action, reason: why || undefined }) });
    setBusy(false);
    if (!res.ok) { toast(res.error.message, true); return; }
    toast(action === "APPROVE" ? "Facture validée." : action === "REJECT" ? "Facture rejetée." : action === "ISSUE" ? "Facture émise." : "Facture soumise pour validation.");
    await load();
  };

  if (!user) return null;
  if (loading) return <><Head title="Facture" sub="Chargement…" /><div className="card"><div className="empty">Chargement…</div></div></>;
  if (error || !inv) return <><Head title="Facture introuvable" sub={error || "Cette facture n'existe pas."} /><div className="card"><button className="bp" onClick={() => go("invoices")}>Retour aux factures</button></div></>;

  const r = user.r;
  const ix = STEPS.indexOf(inv.status === "REJECTED" ? "DRAFT" : inv.status);
  return (
    <>
      <Head
        title={inv.publicNumber || `Brouillon ${inv.id.slice(-6).toUpperCase()}`}
        sub={`${inv.client?.name || "—"} — ${inv.project?.name || "—"}`}
        action={<button onClick={() => window.print()}>Imprimer / PDF</button>}
        bc={<><a onClick={() => go(r === "val" ? "pending" : "invoices")}>Factures</a> / {inv.publicNumber || inv.id.slice(-6).toUpperCase()}</>}
      />

      {r === "val" && inv.status === "PENDING_VALIDATION" ? (
        <section className="card validation-action-card">
          <div className="validation-action-head">
            <div>
              <span className="validation-eyebrow">ACTION REQUISE</span>
              <h2>Valider la facture {inv.publicNumber || inv.id.slice(-6).toUpperCase()}</h2>
              <p>Contrôlez le montant et les informations, puis choisissez une décision.</p>
            </div>
            <strong className="validation-total">{fmt(inv.netToPay)}</strong>
          </div>
          <div className="f">
            <label htmlFor="why">Motif du rejet (obligatoire uniquement si vous rejetez)</label>
            <textarea id="why" rows={3} placeholder="Expliquez les corrections demandées au préparateur…" value={why} onChange={(e) => setWhy(e.target.value)} />
          </div>
          <div className="validation-actions">
            <button className="bp" type="button" disabled={busy} onClick={() => act("APPROVE")}>Approuver la facture</button>
            <button className="bd" type="button" disabled={busy} onClick={() => act("REJECT")}>Rejeter avec motif</button>
          </div>
          <p className="sm mu">Après approbation, le préparateur pourra émettre la facture selon les règles validées. Après rejet, elle sera renvoyée pour correction.</p>
        </section>
      ) : null}

      <div className="wf">
        {STEPS.map((s, k) => <span key={s} className={k < ix ? "dn" : k === ix ? "on" : ""}>{labels[s]}</span>)}
        {inv.status === "REJECTED" ? <span className="on" style={{ background: "var(--erb)", color: "var(--er)" }}>Rejetée</span> : null}
      </div>

      {inv.rejectionReason ? <div className="note" style={{ background: "var(--erb)", color: "var(--er)" }}><b>Motif du rejet :</b> {inv.rejectionReason}</div> : null}

      <div className="grid two">
        <div className="card">
          <h2>Informations de la facture</h2>
          {[ ["Client", inv.client?.name], ["Projet", inv.project?.name], ["Type", inv.type], ["Date d\u2019\u00e9mission", d(inv.issueDate)], ["\u00c9ch\u00e9ance", d(inv.dueDate)], ["Objet", inv.object || "—"], ["TVA", inv.tvaRate != null ? `${inv.tvaRate} %` : "—"] ].map(([k,v]) => (
            <div className="row" key={String(k)}><span className="mu">{k}</span><span>{v as any}</span></div>
          ))}
          <h3 style={{ marginTop: 14 }}>Détail des lignes</h3>
          <Tbl h={["Désignation","Qté","Prix unitaire","Montant"]} rows={inv.lines.map((l) => ({ c: [l.designation, String(l.quantity), fmt(Number(l.unitPrice)), fmt(Number(l.total))] }))} empty="Aucune ligne." />
          <h3 style={{ marginTop: 14 }}>Versions enregistrées</h3>
          <div className="sm mu">{"L\u2019historique des versions de brouillon n\u2019est pas disponible via une API d\u00e9di\u00e9e \u00e0 cette \u00e9tape. L\u2019historique des statuts est affich\u00e9 ci-dessous."}</div>
        </div>

        <div className="card">
          <h2>Récapitulatif financier</h2>
          {[ ["Total HT", fmt(inv.subtotalHt)], ["Remise", fmt(inv.discountAmount)], ["Net HT", fmt(inv.netHt)], ["TVA", fmt(inv.tvaAmount)], ["Total TTC", fmt(inv.totalTtc)], ["Récupération d\u2019avance", `- ${fmt(Number(inv.advanceRecoveryAmount || 0))}`] ].map(([k,v]) => (
            <div className="row" key={String(k)}><span>{k}</span><span>{v as any}</span></div>
          ))}
          <div className="row tot"><span>Net à payer</span><span>{fmt(inv.netToPay)}</span></div>
          <div className="row"><span className="mu">Déjà réglé</span><span>{fmt(inv.paidAmount)}</span></div>
          <div className="row"><span className="mu">Reste</span><b>{fmt(inv.outstandingAmount)}</b></div>
        </div>
      </div>

      {r === "prep" && (inv.status === "DRAFT" || inv.status === "REJECTED") ? (
        <div className="card" style={{ marginTop: 14, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <button className="bp" disabled={busy} onClick={() => router.push(`/invoices/new?edit=${inv.id}`)}>Modifier / corriger la facture</button>
          <button disabled={busy} onClick={() => act("SUBMIT")}>{inv.status === "REJECTED" ? "Corriger et resoumettre" : "Soumettre pour validation"}</button>
          <span className="sm mu">Le brouillon doit être complet avant soumission.</span>
        </div>
      ) : null}
      {r === "prep" && inv.status === "VALIDATED" ? (
        <div className="card" style={{ marginTop: 14 }}>
          <button className="bp" disabled={busy} onClick={() => act("ISSUE")}>Générer le numéro / marquer émise</button>
          <span className="sm mu" style={{ marginLeft: 10 }}>{"L\u2019\u00e9mission est bloqu\u00e9e tant que la num\u00e9rotation/r\u00e8gles BK FIRE ne sont pas valid\u00e9es."}</span>
        </div>
      ) : null}
      {r === "prep" && ["ISSUED", "PARTIALLY_PAID"].includes(inv.status) && inv.outstandingAmount > 0 ? (
        <div className="card" style={{ marginTop: 14 }}>
          <button className="bp" onClick={() => go("newpay", inv.id)}>Enregistrer un règlement</button>
          <span className="sm mu" style={{ marginLeft: 10 }}>Facture émise : non modifiable.</span>
        </div>
      ) : null}

      <div className="card" style={{ marginTop: 14 }}>
        <h2>Paiements</h2>
        <Tbl h={["Date","Montant","Mode","Référence"]} rows={(inv.payments || []).map(p => ({ c:[d(p.paidAt), fmt(Number(p.amount)), p.method, p.reference || "—"] }))} empty="Aucun paiement enregistré." />
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h2>Avoirs</h2>
        <Tbl h={["Date","Montant","Motif"]} rows={(inv.creditNotes || []).map(cn => ({ c:[d(cn.createdAt), fmt(Number(cn.amount)), cn.reason || "—"] }))} empty="Aucun avoir." />
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h2>Historique des statuts</h2>
        <Tbl h={["Date","De","Vers","Motif"]} rows={(inv.statusHistory || []).map((h) => ({ c: [new Date(h.createdAt).toLocaleString("fr-FR"), h.fromStatus ? (labels[h.fromStatus] || h.fromStatus) : "—", labels[h.toStatus] || h.toStatus, h.reason || "—"] }))} empty="Aucun historique." />
      </div>
    </>
  );
}
