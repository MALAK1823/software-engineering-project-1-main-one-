"use client";

import { useEffect, useState } from "react";
import { useDemo } from "@/lib/store";
import { B, Head, Kpi, Tbl } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";

type Summary = { clients: number; projects: number; invoices: number; issuedInvoices: number; totalInvoiced: number; totalPaid: number; totalOutstanding: number };
type Inv = { id: string; publicNumber: string | null; status: string; netToPay: number; project?: { name: string } | null; client?: { name: string } | null; dueDate?: string | null };
type Audit = { id: string; createdAt: string; actorName?: string | null; summary: string; action: string };

const statusLabel: Record<string, string> = { DRAFT: "Brouillon", PENDING_VALIDATION: "En attente de validation", VALIDATED: "Validée", REJECTED: "Rejetée", ISSUED: "Émise", PARTIALLY_PAID: "Partiellement payée", PAID: "Payée", CANCELLED: "Annulée" };
function fmt(v: number) { return new Intl.NumberFormat("fr-DZ", { maximumFractionDigits: 2 }).format(v || 0) + " DA"; }
function displayStatus(s: string) { return statusLabel[s] || s; }

export default function DashboardPage() {
  const { user, go } = useDemo();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [summaryErr, setSummaryErr] = useState<string | null>(null);
  const [pending, setPending] = useState<Inv[]>([]);
  const [issued, setIssued] = useState<Inv[]>([]);
  const [recent, setRecent] = useState<Inv[]>([]);
  const [audit, setAudit] = useState<Audit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [s, p, inv, au] = await Promise.all([
        apiFetch<{ summary: Summary }>("/api/reports/summary"),
        apiFetch<{ invoices: Inv[] }>("/api/invoices?status=PENDING_VALIDATION"),
        apiFetch<{ invoices: Inv[] }>("/api/invoices"),
        apiFetch<{ logs: Audit[] }>("/api/audit?limit=6"),
      ]);
      if (s.ok) setSummary(s.data.summary); else setSummaryErr(s.error.message);
      if (p.ok) setPending(p.data.invoices);
      if (inv.ok) {
        const all = inv.data.invoices;
        setRecent(all.slice(0, 8));
        setIssued(all.filter((i) => ["ISSUED", "PARTIALLY_PAID"].includes(i.status)));
      }
      if (au.ok) setAudit(au.data.logs || []);
      setLoading(false);
    })();
  }, []);

  if (!user) return null;
  const r = user.r;
  const byStatus = (st: string) => recent.filter((i) => i.status === st).length;

  const Unavailable = ({ text = "Indicateur indisponible (donnée non calculée par l’API)." }: { text?: string }) => (
    <div className="empty" style={{ padding: 16 }}>{text}</div>
  );

  return (
    <>
      {r === "prep" ? (
        <Head title="Bonjour" sub="Vos factures du jour" action={<button className="bp" onClick={() => go("new")}>+ Créer une facture</button>} />
      ) : r === "val" ? (
        <Head title="Validation des factures" sub="Votre file de contrôle" />
      ) : r === "chan" ? (
        <Head title="Mes chantiers" sub="Consultation en lecture seule" />
      ) : r === "adm" ? (
        <Head title="Administration" sub="Gestion des accès" />
      ) : (
        <Head title="Tableau de bord" sub="Vue globale de l’activité BK FIRE" />
      )}

      {loading ? <div className="card"><div className="empty">Chargement…</div></div> : null}

      {r === "resp" && (
        <>
          <div className="grid k">
            <Kpi label="Projets actifs" value={summary ? summary.projects : "—"} sub={summaryErr ? "Accès restreint" : ""} />
            <Kpi label="Total facturé" value={summary ? fmt(summary.totalInvoiced) : "—"} />
            <Kpi label="Total encaissé" value={summary ? fmt(summary.totalPaid) : "—"} />
            <Kpi label="Total des impayés" value={summary ? fmt(summary.totalOutstanding) : "—"} />
            <Kpi label="Factures émises" value={summary ? summary.issuedInvoices : "—"} />
            <Kpi label="Avances à récupérer" value="Indisponible" sub="Calcul non disponible" />
          </div>
          <div className="grid dashgrid" style={{ marginTop: 14 }}>
            <div className="card">
              <h2>Évolution du facturé (M DA)</h2>
              <Unavailable text="Graphique indisponible : aucune série historique validée n’est fournie par l’API." />
            </div>
            <div className="card">
              <h2>À valider ({pending.length})</h2>
              <Tbl h={["N°", "Projet", "Statut"]} rows={pending.map((i) => ({ go: () => go("invoice", i.id), c: [i.publicNumber || i.id.slice(-6).toUpperCase(), i.project?.name || "—", <B key="b" st={displayStatus(i.status)} />] }))} empty="Aucune facture en attente." />
            </div>
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <h2>Impayés</h2>
            <Tbl h={["N°", "Projet", "Reste à payer", "Statut"]} rows={issued.map((i) => ({ go: () => go("invoice", i.id), c: [i.publicNumber || i.id.slice(-6).toUpperCase(), i.project?.name || "—", fmt(Number(i.netToPay)), <B key="b" st={displayStatus(i.status)} />] }))} empty="Aucune facture impayée." />
          </div>
        </>
      )}

      {r === "prep" && (
        <>
          <div className="grid k">
            <Kpi label="Brouillons" value={byStatus("DRAFT")} />
            <Kpi label="En attente de validation" value={byStatus("PENDING_VALIDATION")} />
            <Kpi label="Rejetées à corriger" value={byStatus("REJECTED")} />
            <Kpi label="Émises" value={byStatus("ISSUED")} />
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <h2>Actions rapides</h2>
            <button className="bp" onClick={() => go("new")}>Nouvelle facture</button>{" "}
            <button onClick={() => go("payments")}>Enregistrer un règlement</button>{" "}
            <button onClick={() => go("situations")}>Situations de travaux</button>
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <h2>À traiter</h2>
            <Tbl h={["N°", "Projet", "Date", "Net à payer", "Statut"]} rows={recent.filter((i) => ["DRAFT", "REJECTED"].includes(i.status)).map((i) => ({ go: () => go("invoice", i.id), c: [i.publicNumber || i.id.slice(-6).toUpperCase(), i.project?.name || "—", "—", fmt(Number(i.netToPay)), <B key="b" st={displayStatus(i.status)} />] }))} empty="Aucune facture à traiter." />
          </div>
        </>
      )}

      {r === "val" && (
        <>
          <div className="grid k">
            <Kpi label="En attente" value={pending.length} />
            <Kpi label="Approuvées" value={recent.filter((i) => ["VALIDATED", "ISSUED", "PAID", "PARTIALLY_PAID"].includes(i.status)).length} />
            <Kpi label="Rejetées" value={recent.filter((i) => i.status === "REJECTED").length} />
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <h2>Factures à valider</h2>
            <Tbl h={["N°", "Projet", "Date", "Net à payer", "Statut"]} rows={pending.map((i) => ({ go: () => go("invoice", i.id), c: [i.publicNumber || i.id.slice(-6).toUpperCase(), i.project?.name || "—", "—", fmt(Number(i.netToPay)), <B key="b" st={displayStatus(i.status)} />] }))} empty="Aucune facture en attente." />
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <h2>Décisions récentes</h2>
            {audit.length ? audit.map((l) => <div className="row" key={l.id}><span>{l.summary}</span><span className="mu">{new Date(l.createdAt).toLocaleString("fr-FR")}</span></div>) : <div className="empty">Aucune décision récente disponible.</div>}
          </div>
        </>
      )}

      {r === "chan" && (
        <>
          <div className="grid k">
            <Kpi label="Projets affectés" value={summary ? summary.projects : "—"} />
            <Kpi label="Factures" value={summary ? summary.invoices : "—"} />
            <Kpi label="Factures émises" value={summary ? summary.issuedInvoices : "—"} />
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <h2>Derniers avancements</h2>
            <Unavailable text="Données d’avancement détaillées indisponibles sur ce tableau de bord (aucun endpoint d’agrégation dédié)." />
          </div>
        </>
      )}

      {r === "adm" && (
        <>
          <div className="grid k">
            <Kpi label="Clients" value={summary ? summary.clients : "—"} />
            <Kpi label="Projets" value={summary ? summary.projects : "—"} />
            <Kpi label="Factures" value={summary ? summary.invoices : "—"} />
          </div>
          <div className="grid two" style={{ marginTop: 14 }}>
            <div className="card">
              <h2>Résumé</h2>
              {summary ? (
                <>
                  <div className="row"><span className="mu">Total facturé</span><b>{fmt(summary.totalInvoiced)}</b></div>
                  <div className="row"><span className="mu">Total encaissé</span><b>{fmt(summary.totalPaid)}</b></div>
                  <div className="row"><span className="mu">Reste à encaisser</span><b>{fmt(summary.totalOutstanding)}</b></div>
                </>
              ) : <Unavailable text={summaryErr || "Résumé indisponible pour ce rôle."} />}
            </div>
            <div className="card">
              <h2>Activités récentes</h2>
              {audit.length ? audit.map((l) => <div className="row" key={l.id}><span>{l.summary}</span><span className="mu sm">{new Date(l.createdAt).toLocaleString("fr-FR")}</span></div>) : <div className="empty">Aucune activité disponible.</div>}
            </div>
          </div>
        </>
      )}
    </>
  );
}
