"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useDemo } from "@/lib/store";
import { todayISO } from "@/data/demo";
import { Head } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";

type Client = { id: string; name: string };
type Project = { id: string; name: string; clientId: string; client?: { name: string } };
type WS = { id: string; label: string; projectId: string; progressPct: number | null; amountHt: number | null };
type InvoiceLine = { designation: string; quantity: number; unitPrice: number; unit: string };
type InvoiceDetail = {
  id: string; type: "PROGRESS" | "FINAL"; status: string; clientId: string; projectId: string;
  workStatementId: string | null; issueDate: string | null; dueDate: string | null; object: string | null;
  tvaRate: number | null; advanceRecoveryAmount: number | null; discountRate: number | null; stampAmount: number | null;
  taxExempt?: boolean | null; exemptionReason?: string | null;
  lines: { designation: string; quantity: number; unitPrice: number; unit: string | null }[];
};

const NAMES = ["Informations", "Travaux", "Calculs", "Validation"];
function round2(n: number) { return Math.round((n + Number.EPSILON) * 100) / 100; }
function fmt(v: number) { return new Intl.NumberFormat("fr-DZ", { maximumFractionDigits: 2 }).format(v || 0) + " DA"; }

export default function NewInvoicePage() {
  const { user, toast } = useDemo();
  const router = useRouter();
  const [editId, setEditId] = useState<string | null>(null);
  useEffect(() => { setEditId(new URLSearchParams(window.location.search).get("edit")); }, []);

  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [workStatements, setWorkStatements] = useState<WS[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [step, setStep] = useState(1);
  const [clientId, setClientId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [type, setType] = useState<"PROGRESS" | "FINAL">("PROGRESS");
  const [workStatementId, setWorkStatementId] = useState("");
  const [issueDate, setIssueDate] = useState(todayISO());
  const [dueDate, setDueDate] = useState("");
  const [object, setObject] = useState("");
  const [lines, setLines] = useState<InvoiceLine[]>([{ designation: "", quantity: 1, unitPrice: 0, unit: "" }]);
  const [tvaRate, setTvaRate] = useState<string>("");
  const [taxExempt, setTaxExempt] = useState(false);
  const [exemptionReason, setExemptionReason] = useState("");
  const [advanceRecoveryAmount, setAdvanceRecoveryAmount] = useState<string>("");

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("edit");
    (async () => {
      setLoading(true);
      const reqs: Promise<any>[] = [
        apiFetch<{ clients: Client[] }>("/api/clients"),
        apiFetch<{ projects: Project[] }>("/api/projects"),
        apiFetch<{ workStatements: WS[] }>("/api/work-statements"),
      ];
      if (id) reqs.push(apiFetch<{ invoice: InvoiceDetail }>(`/api/invoices/${id}`));
      const [c, p, w, invRes] = await Promise.all(reqs);
      const err = !c.ok ? c.error.message : !p.ok ? p.error.message : !w.ok ? w.error.message : (invRes && !invRes.ok ? invRes.error.message : null);
      if (err) setLoadError(err);
      if (c.ok) setClients(c.data.clients);
      if (p.ok) setProjects(p.data.projects);
      if (w.ok) setWorkStatements(w.data.workStatements);
      if (invRes && invRes.ok) {
        const i = invRes.data.invoice;
        if (!["DRAFT", "REJECTED"].includes(i.status)) {
          setLoadError("Seul un brouillon ou une facture rejetée peut être modifié.");
        } else {
          setClientId(i.clientId);
          setProjectId(i.projectId);
          setType(i.type);
          setWorkStatementId(i.workStatementId || "");
          setIssueDate(i.issueDate ? String(i.issueDate).slice(0, 10) : todayISO());
          setDueDate(i.dueDate ? String(i.dueDate).slice(0, 10) : "");
          setObject(i.object || "");
          setLines(i.lines?.length ? i.lines.map((l: InvoiceDetail["lines"][number]) => ({ designation: l.designation, quantity: Number(l.quantity), unitPrice: Number(l.unitPrice), unit: l.unit || "" })) : [{ designation: "", quantity: 1, unitPrice: 0, unit: "" }]);
          setTvaRate(i.tvaRate == null ? "" : String(i.tvaRate));
          setTaxExempt(!!i.taxExempt);
          setExemptionReason(i.exemptionReason || "");
          setAdvanceRecoveryAmount(i.advanceRecoveryAmount == null ? "" : String(i.advanceRecoveryAmount));
        }
      }
      setLoading(false);
    })();
  }, []);

  const filteredProjects = useMemo(() => projects.filter((p) => !clientId || p.clientId === clientId), [projects, clientId]);
  const filteredWS = useMemo(() => workStatements.filter((w) => w.projectId === projectId), [workStatements, projectId]);
  const totals = useMemo(() => {
    const ht = round2(lines.reduce((s, l) => s + (Number(l.quantity) * Number(l.unitPrice)), 0));
    const rate = taxExempt ? 0 : Math.max(0, Math.min(100, Number(tvaRate || 0)));
    const tax = round2(ht * rate / 100);
    const ttc = round2(ht + tax);
    const rec = round2(Number(advanceRecoveryAmount || 0));
    const net = round2(Math.max(0, ttc - rec));
    return { ht, rate, tax, ttc, rec, net };
  }, [lines, tvaRate, taxExempt, advanceRecoveryAmount]);

  if (!user) return null;
  if (loading) return <><Head title="Nouvelle facture" sub="Chargement…" /><div className="card"><div className="empty">Chargement des données…</div></div></>;
  if (loadError) return <><Head title={editId ? "Modifier la facture" : "Créer une facture"} sub="Erreur" /><div className="card"><div className="empty" style={{ color: "var(--er)" }}>{loadError}</div><div style={{ marginTop: 10 }}><button onClick={() => router.push("/invoices")}>Retour aux factures</button></div></div></>;

  const canNext = () => {
    if (step === 1) {
      if (!clientId || !projectId) { toast("Choisissez un client et un projet.", true); return false; }
      if (dueDate && issueDate && dueDate < issueDate) { toast("La date d'échéance ne peut pas précéder la date de facture.", true); return false; }
    }
    if (step === 2) {
      if (!lines.length || lines.some((l: InvoiceLine) => !l.designation.trim() || !(Number(l.quantity) > 0) || Number(l.unitPrice) < 0 || !Number.isFinite(Number(l.unitPrice)))) {
        toast("Chaque ligne doit avoir une désignation, une quantité positive et un prix valide.", true); return false;
      }
    }
    if (step === 3) {
      if (Number(advanceRecoveryAmount || 0) < 0) { toast("La récupération d'avance ne peut pas être négative.", true); return false; }
      if (totals.ht <= 0) { toast("Le montant HT doit être supérieur à zéro.", true); return false; }
    }
    return true;
  };

  const buildPayload = () => ({
    type,
    clientId,
    projectId,
    workStatementId: workStatementId || null,
    issueDate: issueDate || null,
    dueDate: dueDate || null,
    object: object || null,
    tvaRate: tvaRate === "" ? null : Number(tvaRate),
    advanceRecoveryAmount: advanceRecoveryAmount === "" ? null : Number(advanceRecoveryAmount),
    advanceRecoveryMode: advanceRecoveryAmount ? "manual_provisional" : null,
    lines: lines.map((l) => ({ designation: l.designation, quantity: Number(l.quantity), unitPrice: Number(l.unitPrice), unit: l.unit || null })),
  });

  const saveDraft = async (submitAfterCreate: boolean) => {
    if (!canNext()) return;
    setSaving(true);
    const isEdit = !!editId;
    const res = await apiFetch<{ invoice: { id: string } }>(isEdit ? `/api/invoices/${editId}` : "/api/invoices", {
      method: isEdit ? "PATCH" : "POST",
      body: JSON.stringify(buildPayload()),
    });
    if (!res.ok) { setSaving(false); toast(res.error.message, true); return; }
    const id = res.data.invoice.id;
    if (submitAfterCreate) {
      const sub = await apiFetch(`/api/invoices/${id}/status`, { method: "POST", body: JSON.stringify({ action: "SUBMIT" }) });
      setSaving(false);
      if (!sub.ok) { toast(`Brouillon enregistré, mais soumission impossible : ${sub.error.message}`, true); router.push(`/invoices/${id}`); return; }
      toast("Facture soumise pour validation.");
      router.push(`/invoices/${id}`);
      return;
    }
    setSaving(false);
    toast(editId ? "Brouillon mis à jour." : "Brouillon enregistré.");
    router.push(`/invoices/${id}`);
  };

  return (
    <>
      <Head title={editId ? "Modifier la facture" : "Créer une facture"} sub={`Étape ${step} sur 4`} action={<button onClick={() => router.push(editId ? `/invoices/${editId}` : "/invoices")}>Annuler</button>} />
      <div className="stp">
        {NAMES.map((n, k) => (
          <div key={n} className={k + 1 === step ? "on" : k + 1 < step ? "dn" : ""}>{k + 1}. {n}</div>
        ))}
      </div>
      <div className="wizardgrid">
        <div className="card">
          <h2>{step === 1 ? "Informations générales" : NAMES[step - 1]}</h2>

          {step === 1 ? (
            <div className="grid two">
              <div className="f">
                <label>Client</label>
                <select value={clientId} onChange={(e) => { setClientId(e.target.value); setProjectId(""); setWorkStatementId(""); }}>
                  <option value="">Choisir…</option>
                  {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="f">
                <label>Projet / contrat</label>
                <select value={projectId} onChange={(e) => { setProjectId(e.target.value); setWorkStatementId(""); }}>
                  <option value="">Choisir…</option>
                  {filteredProjects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="f">
                <label>Type de facture</label>
                <select value={type} onChange={(e) => { setType(e.target.value as "PROGRESS" | "FINAL"); setWorkStatementId(""); }}>
                  <option value="PROGRESS">Progressive</option>
                  <option value="FINAL">Finale</option>
                </select>
              </div>
              {type === "PROGRESS" ? (
                <div className="f">
                  <label>Situation de travaux (facture progressive)</label>
                  <select value={workStatementId} onChange={(e) => setWorkStatementId(e.target.value)}>
                    <option value="">Sélectionner une situation…</option>
                    {filteredWS.map((w) => <option key={w.id} value={w.id}>{w.label}{w.progressPct != null ? ` (${w.progressPct}%)` : ""}{w.amountHt != null ? ` · ${fmt(Number(w.amountHt))}` : ""}</option>)}
                  </select>
                </div>
              ) : null}
              <div className="f"><label>Date de facture</label><input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} /></div>
              <div className="f"><label>Date d&apos;échéance</label><input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></div>
              <div className="f"><label>Objet</label><input value={object} onChange={(e) => setObject(e.target.value)} /></div>
              <div className="f"><label>Numéro</label><input value={editId ? "Brouillon existant (numéro attribué à l'émission)" : "Attribué à l'émission (règle BK FIRE à valider)"} readOnly /></div>
            </div>
          ) : null}

          {step === 2 ? (
            <>
              <div className="tw">
                <table>
                  <thead><tr><th>Désignation</th><th>Qté</th><th>Prix unitaire</th><th className="r">Montant</th><th></th></tr></thead>
                  <tbody>
                    {lines.map((x, k) => (
                      <tr key={k}>
                        <td><input value={x.designation} onChange={(e) => setLines(lines.map((it, idx) => idx === k ? { ...it, designation: e.target.value } : it))} /></td>
                        <td style={{ width: 90 }}><input type="number" min={0} step="0.001" value={x.quantity} onChange={(e) => setLines(lines.map((it, idx) => idx === k ? { ...it, quantity: Number(e.target.value) } : it))} /></td>
                        <td style={{ width: 150 }}><input type="number" min={0} step="0.01" value={x.unitPrice} onChange={(e) => setLines(lines.map((it, idx) => idx === k ? { ...it, unitPrice: Number(e.target.value) } : it))} /></td>
                        <td className="r">{fmt(Number(x.quantity) * Number(x.unitPrice))}</td>
                        <td><button type="button" title="Supprimer la ligne" onClick={() => setLines(lines.filter((_, idx) => idx !== k))}>×</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button style={{ marginTop: 10 }} onClick={() => setLines([...lines, { designation: "", quantity: 1, unitPrice: 0, unit: "" }])}>+ Ajouter une ligne</button>
            </>
          ) : null}

          {step === 3 ? (
            <>
              <div className="note">Les taux et modalités doivent correspondre au contrat signé. L&apos;exonération doit être justifiée et vérifiée par BK FIRE. Aucune règle financière/légale non validée n&apos;est appliquée automatiquement.</div>
              <div className="grid two">
                <div>
                  <div className="f"><label>Taux TVA (%)</label><input type="number" min={0} max={100} step="0.01" value={tvaRate} disabled={taxExempt} onChange={(e) => setTvaRate(e.target.value)} /></div>
                  <div className="f"><label><input type="checkbox" style={{ width: "auto", marginRight: 8 }} checked={taxExempt} onChange={(e) => { setTaxExempt(e.target.checked); if (e.target.checked) setTvaRate("0"); }} /> Facture exonérée de TVA (indicateur visuel uniquement — non persisté par l&apos;API actuelle)</label></div>
                  {taxExempt ? <div className="f"><label>Motif / référence de l&apos;exonération</label><input value={exemptionReason} onChange={(e) => setExemptionReason(e.target.value)} placeholder="Référence justificative (non persistée)" /></div> : null}
                  <div className="f"><label>Avance totale reçue</label><input value="Indisponible (règle/API BK FIRE à confirmer)" readOnly /></div>
                  <div className="f"><label>Avance déjà récupérée / réservée</label><input value="Indisponible (règle/API BK FIRE à confirmer)" readOnly /></div>
                  <div className="f"><label>Avance encore disponible</label><input value="Indisponible (règle/API BK FIRE à confirmer)" readOnly /></div>
                  <div className="f"><label>Récupération actuelle (DA)</label><input type="number" min={0} step="0.01" value={advanceRecoveryAmount} onChange={(e) => setAdvanceRecoveryAmount(e.target.value)} /></div>
                  <p className="sm mu">Le calcul automatique selon le taux contractuel n&apos;est pas activé : règle de récupération d&apos;avance non validée BK FIRE. Saisie manuelle provisoire uniquement.</p>
                </div>
                <div className="card" id="cb">
                  <h2>Récapitulatif</h2>
                  <div className="row"><span>Total HT</span><span>{fmt(totals.ht)}</span></div>
                  <div className="row"><span>{taxExempt ? "TVA exonérée" : `TVA (${totals.rate} %)`}</span><span>{fmt(totals.tax)}</span></div>
                  <div className="row"><span>Total TTC</span><span>{fmt(totals.ttc)}</span></div>
                  <div className="row"><span>Avance disponible</span><span>Indisponible</span></div>
                  <div className="row"><span>Récupération actuelle</span><span>− {fmt(totals.rec)}</span></div>
                  <div className="row"><span>Avance restante après</span><span>Indisponible</span></div>
                  <div className="row tot"><span>Net à payer</span><span>{fmt(totals.net)}</span></div>
                </div>
              </div>
            </>
          ) : null}

          {step === 4 ? (
            <div className="card">
              <h2>Aperçu</h2>
              <div className="row"><span>Client</span><b>{clients.find((c) => c.id === clientId)?.name || "—"}</b></div>
              <div className="row"><span>Projet</span><b>{projects.find((p) => p.id === projectId)?.name || "—"}</b></div>
              <div className="row"><span>Type</span><b>{type === "PROGRESS" ? "Progressive" : "Finale"}</b></div>
              {object ? <div className="row"><span>Objet</span><b>{object}</b></div> : null}
              <div className="row"><span>Total HT</span><span>{fmt(totals.ht)}</span></div>
              <div className="row"><span>TVA</span><span>{fmt(totals.tax)}</span></div>
              <div className="row"><span>Total TTC</span><span>{fmt(totals.ttc)}</span></div>
              <div className="row"><span>Récupération d&apos;avance</span><span>− {fmt(totals.rec)}</span></div>
              <div className="row"><span>Échéance</span><span>{dueDate || "À définir"}</span></div>
              <div className="row tot"><span>Net à payer</span><span>{fmt(totals.net)}</span></div>
            </div>
          ) : null}
        </div>

        <aside>
          <div className="card guide">
            <h2>Une facture, pas à pas.</h2>
            <p>Un assistant pour créer des factures progressives fiables.</p>
            <ol>
              <li>Informations</li>
              <li>Travaux</li>
              <li>Calculs</li>
              <li>Validation</li>
            </ol>
          </div>
          <div className="note" style={{ marginTop: 15 }}><b>Avant de continuer</b><br />Vérifiez les informations du contrat et les montants.</div>
        </aside>
      </div>

      <div className="wizardactions" style={{ marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
        {step > 1 ? <button onClick={() => setStep(step - 1)} disabled={saving}>← Retour</button> : null}
        {step < 4 ? <button className="bp" onClick={() => { if (canNext()) setStep(step + 1); }}>Suivant →</button> : (
          <>
            <button onClick={() => saveDraft(false)} disabled={saving}>{saving ? "Enregistrement..." : `Enregistrer ${editId ? "la version" : "brouillon"}`}</button>
            <button className="bp" onClick={() => saveDraft(true)} disabled={saving}>{saving ? "Enregistrement..." : "Soumettre pour validation"}</button>
          </>
        )}
      </div>
    </>
  );
}
