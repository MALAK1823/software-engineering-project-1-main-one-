"use client";

import { useEffect, useState } from "react";
import { useDemo } from "@/lib/store";
import { fmt } from "@/data/demo";
import { B, Head, Prog, Tbl } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";

type Project = {
  id: string; name: string; status: string; amountHt: number; progressPct: number; location: string | null;
  contractRef: string | null; contractDate: string | null; paymentTerms: string | null; milestones: string | null;
  contractType: string | null; delay: string | null; notes: string | null;
  advancePct: number | null; advanceFixed: number | null; advanceMode: string | null;
  client: { id: string; name: string };
  advances: Array<{ id: string; amount: number; date: string; reference: string | null; recoveredAmount: number }>;
  workStatements: Array<{ id: string; label: string; progressPct: number | null; amountHt: number | null; createdAt: string }>;
  invoices: Array<{ id: string; publicNumber: string | null; status: string; type: string; totalTtc: number | string; issueDate: string | null }>;
};
const statusLabel: Record<string, string> = { active: "En cours", suspended: "Suspendu", closed: "Terminé" };

export default function ProjectDetailPage({ params }: { params: { id: string } }) {
  const { user, go } = useDemo();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const res = await apiFetch<{ project: Project }>(`/api/projects/${params.id}`);
      if (!res.ok) setError(res.error.message); else setProject(res.data.project);
      setLoading(false);
    })();
  }, [params.id]);

  if (!user) return null;
  if (loading) return <><Head title="Projet" sub="Chargement…" /><div className="card"><div className="empty">Chargement du projet…</div></div></>;
  if (error || !project) return <Head title="Projet introuvable" sub={error || "Ce projet n'existe pas."} />;

  const p = project;
  const ch = user.r === "chan";
  const advanceReceived = (p.advances || []).reduce((s, a) => s + Number(a.amount), 0);
  const advanceRecovered = (p.advances || []).reduce((s, a) => s + Number(a.recoveredAmount || 0), 0);
  const infoRows: [string, React.ReactNode][] = [
    ["Client", p.client?.name || "—"],
    ["Référence du contrat", p.contractRef || "—"],
    ["Date de signature", p.contractDate ? new Date(p.contractDate).toLocaleDateString("fr-FR") : "—"],
    ["Conditions de facturation", p.paymentTerms || "—"],
    ["Jalons / échéances", p.milestones || "—"],
    ["Type", p.contractType || "—"],
    ["Lieu", p.location || "—"],
    ["Délais / période", p.delay || "—"],
    ["Statut", <B key="st" st={statusLabel[p.status] || p.status} />],
  ];

  return (
    <>
      <Head
        title={p.name}
        sub={`${p.client?.name || "—"} · ${p.location || "—"}`}
        bc={<><a onClick={() => go("projects")}>Projets</a> / {p.name}</>}
      />
      <div className="grid two">
        <div className="card">
          <h2>Informations</h2>
          {infoRows.map((x) => (
            <div className="row" key={x[0]}>
              <span className="mu">{x[0]}</span>
              <span>{x[1]}</span>
            </div>
          ))}
          <div className="row">
            <span className="mu">Avancement</span>
            <Prog p={Number(p.progressPct || 0)} />
          </div>
        </div>
        {ch ? (
          <div className="card">
            <h2>Documents autorisés</h2>
            <div className="empty">Aucun document disponible.</div>
            <p className="sm mu" style={{ marginTop: 10 }}>Aucune donnée financière n&apos;est accessible dans cet espace.</p>
          </div>
        ) : (
          <div className="card">
            <h2>Contrat & avance</h2>
            <div className="row"><span className="mu">Montant du contrat</span><b>{fmt(Number(p.amountHt))}</b></div>
            <div className="row"><span className="mu">Référence du contrat</span><b>{p.contractRef || "—"}</b></div>
            <div className="row"><span className="mu">Date de signature</span><b>{p.contractDate ? new Date(p.contractDate).toLocaleDateString("fr-FR") : "—"}</b></div>
            <div className="row"><span className="mu">Avance reçue</span><b>{fmt(advanceReceived)}</b></div>
            <div className="row"><span className="mu">Taux contractuel de récupération</span><b>{p.advancePct ?? "—"}{p.advancePct != null ? " %" : ""}</b></div>
            <div className="row"><span className="mu">Avance récupérée</span><b>{fmt(advanceRecovered)}</b></div>
            <div className="row"><span className="mu">Avance disponible</span><b>{fmt(Math.max(0, advanceReceived - advanceRecovered))}</b></div>
            <p className="sm mu" style={{ marginTop: 10 }}>La récupération d&apos;avance appliquée aux factures est configurable (règle métier en attente de validation BK FIRE).</p>
          </div>
        )}
      </div>
      {!ch ? (
        <div className="card" style={{ marginTop: 14 }}>
          <h2>Situations de travaux</h2>
          <Tbl
            h={["Date", "Désignation", "Avancement", "Montant"]}
            rows={(p.workStatements || []).map((w) => ({
              c: [new Date(w.createdAt).toLocaleDateString("fr-FR"), w.label, w.progressPct != null ? `${Number(w.progressPct)}%` : "—", w.amountHt != null ? fmt(Number(w.amountHt)) : "—"],
            }))}
            empty="Aucune situation enregistrée."
          />
        </div>
      ) : null}
    </>
  );
}
