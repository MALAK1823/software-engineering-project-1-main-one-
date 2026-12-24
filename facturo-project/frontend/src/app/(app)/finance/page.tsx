"use client";

import { useEffect, useState } from "react";
import { Head, Kpi, Tbl } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";

function fmt(v: number) {
  return new Intl.NumberFormat("fr-DZ", { maximumFractionDigits: 2 }).format(v || 0) + " DA";
}

type Summary = {
  summary: {
    totalInvoiced: number;
    totalPaid: number;
    totalOutstanding: number;
    issuedInvoices: number;
    invoices: number;
  };
  invoices: { id: string; publicNumber: string | null; status: string; client: string; project: string; netToPay: number; paid: number; credited: number }[];
};

export default function FinancePage() {
  const [data, setData] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    apiFetch<Summary>("/api/reports/summary")
      .then((res) => {
        if (!mounted) return;
        if (!res.ok) { setError(res.error.message || "Impossible de charger les indicateurs financiers."); return; }
        setData(res.data);
        setError(null);
      })
      .catch((e: unknown) => { if (mounted) setError(e instanceof Error ? e.message : "Impossible de charger les indicateurs financiers."); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const s = data?.summary;
  const rows = (data?.invoices || []).map((i) => ({
    c: [
      i.project,
      i.client,
      i.publicNumber || i.id.slice(0, 8),
      fmt(i.netToPay),
      fmt(i.paid),
      fmt(Math.max(0, i.netToPay - i.paid - (i.credited || 0))),
    ],
  }));

  return (
    <>
      <Head
        title="Suivi financier"
        sub="Indicateurs calculés à partir des données enregistrées dans la base (factures hors brouillon, rejetée, annulée et en attente de validation)."
      />
      {error ? <div className="alert alert-error" style={{ marginBottom: 14 }}>{error}</div> : null}
      <div className="grid k">
        <Kpi label="Net facturé" value={loading ? "…" : s ? fmt(s.totalInvoiced) : "—"} />
        <Kpi label="Encaissé" value={loading ? "…" : s ? fmt(s.totalPaid) : "—"} />
        <Kpi label="Reste à encaisser" value={loading ? "…" : s ? fmt(s.totalOutstanding) : "—"} />
        <Kpi label="Avances reçues" value="Indisponible" />
      </div>
      {!loading && !error ? (
        <div className="alert" style={{ marginTop: 14 }}>
          L’indicateur « Avances reçues » et la ventilation détaillée par projet/contrat nécessitent une règle métier validée ou un calcul dédié non disponible à cette étape. Aucune donnée de démonstration n’est affichée.
        </div>
      ) : null}
      <div className="card" style={{ marginTop: 14 }}>
        <h2>Situation par facture (données réelles)</h2>
        <Tbl
          h={["Projet", "Client", "Facture", "Net à payer", "Encaissé", "Reste dû"]}
          empty={loading ? "Chargement..." : "Aucune facture prise en compte."}
          rows={rows}
        />
      </div>
    </>
  );
}
