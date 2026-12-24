"use client";

import { useEffect, useMemo, useState } from "react";
import { Head, Kpi, Tbl } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";

type Summary = { clients: number; projects: number; invoices: number; issuedInvoices: number; totalInvoiced: number; totalPaid: number; totalOutstanding: number };
type Row = { id:string; publicNumber:string|null; status:string; client:string; project:string; netToPay:number; paid:number; credited:number; dueDate?: string|null; issueDate?: string|null };

function fmt(v: number) { return new Intl.NumberFormat("fr-DZ", { maximumFractionDigits: 2 }).format(v || 0) + " DA"; }
function daysOverdue(dueDate?: string | null) {
  if (!dueDate) return 0;
  const d = new Date(dueDate + "T00:00:00");
  if (Number.isNaN(d.getTime())) return 0;
  const today = new Date(); today.setHours(0,0,0,0);
  const diff = Math.floor((today.getTime() - d.getTime()) / 86400000);
  return diff > 0 ? diff : 0;
}
function agingBucket(days: number) {
  if (days <= 0) return "Non échu";
  if (days <= 30) return "1-30 jours";
  if (days <= 60) return "31-60 jours";
  if (days <= 90) return "61-90 jours";
  return "> 90 jours";
}

export default function ReportsPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [client, setClient] = useState("");
  const [project, setProject] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [applied, setApplied] = useState({ q:"", client:"", project:"", from:"", to:"" });

  useEffect(() => { (async () => {
    const res = await apiFetch<{ summary: Summary; invoices: Row[] }>("/api/reports/summary");
    if (!res.ok) setError(res.error.message); else { setSummary(res.data.summary); setRows(res.data.invoices || []); }
    setLoading(false);
  })(); }, []);

  const clients = useMemo(() => Array.from(new Set(rows.map(r=>r.client))).sort(), [rows]);
  const projects = useMemo(() => Array.from(new Set(rows.map(r=>r.project))).sort(), [rows]);

  const filtered = useMemo(() => rows.filter((r) => {
    const outstanding = Math.max(0, r.netToPay - r.paid - (r.credited || 0));
    const ref = (r.publicNumber || r.id || "").toLowerCase();
    const hay = `${ref} ${r.client} ${r.project}`.toLowerCase();
    if (applied.q && !hay.includes(applied.q.toLowerCase())) return false;
    if (applied.client && r.client !== applied.client) return false;
    if (applied.project && r.project !== applied.project) return false;
    const d = r.dueDate || r.issueDate || "";
    if (applied.from && d && d < applied.from) return false;
    if (applied.to && d && d > applied.to) return false;
    void outstanding;
    return true;
  }), [rows, applied]);

  const totals = useMemo(() => {
    const net = filtered.reduce((s,r)=>s+r.netToPay,0);
    const paid = filtered.reduce((s,r)=>s+r.paid,0);
    const outstanding = filtered.reduce((s,r)=>s+Math.max(0,r.netToPay-r.paid-(r.credited||0)),0);
    return { net, paid, outstanding };
  }, [filtered]);

  const aging = useMemo(() => {
    const buckets = ["Non échu","1-30 jours","31-60 jours","61-90 jours","> 90 jours"];
    const map: Record<string, number> = Object.fromEntries(buckets.map(b=>[b,0]));
    for (const r of filtered) {
      const out = Math.max(0, r.netToPay - r.paid - (r.credited||0));
      if (out <= 0) continue;
      const days = daysOverdue(r.dueDate);
      map[agingBucket(days)] += out;
    }
    return buckets.map(label => ({ label, amount: map[label] }));
  }, [filtered]);

  const overdue = useMemo(() => filtered.map(r => ({...r, out: Math.max(0, r.netToPay-r.paid-(r.credited||0)), days: daysOverdue(r.dueDate)})).filter(r => r.out > 0 && r.days > 0), [filtered]);
  const byClient = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of filtered) map.set(r.client, (map.get(r.client)||0) + Math.max(0, r.netToPay-r.paid-(r.credited||0)));
    return Array.from(map.entries()).map(([name, amount]) => ({ name, amount })).filter(x=>x.amount>0 || filtered.some(r=>r.client===x.name));
  }, [filtered]);

  function exportCsv() {
    const header = ["Facture","Client","Projet","Net a payer","Paye","Credite","Reste","Echeance"];
    const lines = filtered.map(r => [r.publicNumber || r.id, r.client, r.project, r.netToPay, r.paid, r.credited||0, Math.max(0,r.netToPay-r.paid-(r.credited||0)), r.dueDate || ""].join(";"));
    const blob = new Blob(["\uFEFF" + [header.join(";"), ...lines].join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "facturo-rapport.csv"; a.click(); URL.revokeObjectURL(a.href);
  }

  return (
    <>
      <Head title="Rapports & analyses" sub="Analyse filtrable par période, client, projet et facture" action={<><button onClick={() => window.print()}>Imprimer le rapport</button> <button className="bp" onClick={exportCsv}>Exporter les résultats (CSV)</button></>} />
      {loading ? <div className="card"><div className="empty">Chargement…</div></div> : null}
      {error ? <div className="card"><div className="empty" style={{ color: "var(--er)" }}>{error}</div></div> : null}
      {!loading && !error && (
        <>
          <div className="tool" style={{ alignItems: "end" }}>
            <div><label>Recherche facture / projet</label><input value={q} placeholder="Référence ou mot-clé" onChange={(e)=>setQ(e.target.value)} /></div>
            <div><label>Client</label><select value={client} onChange={(e)=>setClient(e.target.value)}><option value="">Tous les clients</option>{clients.map(c=><option key={c} value={c}>{c}</option>)}</select></div>
            <div><label>Projet</label><select value={project} onChange={(e)=>setProject(e.target.value)}><option value="">Tous les projets</option>{projects.map(p=><option key={p} value={p}>{p}</option>)}</select></div>
            <div><label>Du</label><input type="date" value={from} onChange={(e)=>setFrom(e.target.value)} /></div>
            <div><label>Au</label><input type="date" value={to} onChange={(e)=>setTo(e.target.value)} /></div>
            <button onClick={()=>setApplied({q,client,project,from,to})}>Appliquer</button>
            <button onClick={()=>{ setQ(""); setClient(""); setProject(""); setFrom(""); setTo(""); setApplied({q:"",client:"",project:"",from:"",to:""}); }}>Réinitialiser</button>
          </div>
          <div className="sm mu" style={{ margin: "0 0 12px" }}>{filtered.length} facture(s) dans la sélection</div>
          <div className="grid k">
            <Kpi label="Net facturé" value={fmt(totals.net)} />
            <Kpi label="Encaissements" value={fmt(totals.paid)} />
            <Kpi label="Impayés" value={fmt(totals.outstanding)} />
            <Kpi label="Avances récupérées" value="Indisponible" sub="Calcul non disponible" />
          </div>
          <div className="grid two" style={{ marginTop: 14 }}>
            <div className="card">
              <h2>Ancienneté des impayés</h2>
              <Tbl h={["Tranche","Montant"]} rows={aging.map(x=>({ c:[x.label, fmt(x.amount)] }))} />
            </div>
            <div className="card">
              <h2>Échéances dépassées</h2>
              <Tbl h={["Facture","Échéance","Retard","Reste dû"]} rows={overdue.map(i=>({ c:[i.publicNumber || i.id.slice(-6).toUpperCase(), i.dueDate || "—", i.days + " j", fmt(i.out)] }))} empty="Aucune échéance dépassée." />
            </div>
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <h2>Impayés par client</h2>
            <Tbl h={["Client","Montant restant dû"]} rows={byClient.map(c=>({ c:[c.name, fmt(c.amount)] }))} empty="Aucune donnée." />
          </div>
          <p className="sm mu" style={{ marginTop: 10 }}>Les factures sans date d&apos;échéance renseignée ne sont pas classées comme échues. Les exports sont générés en CSV (format de secours) à partir des données affichées.</p>
        </>
      )}
    </>
  );
}
