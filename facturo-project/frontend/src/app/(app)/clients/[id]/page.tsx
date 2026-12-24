"use client";

import { useEffect, useState } from "react";
import { useDemo } from "@/lib/store";
import { fmt } from "@/data/demo";
import { B, Head, Tbl } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";

type ProjectRow = { id: string; name: string; status: string; amountHt: number | string; contractRef: string | null };
type ClientDetail = {
  id: string; name: string; city: string | null; address: string | null; contact: string | null;
  email: string | null; phone: string | null; nif: string | null; nis: string | null; rc: string | null; ai: string | null;
  contractsTotal: number;
  projects: ProjectRow[];
};

const statusLabel: Record<string, string> = { active: "En cours", suspended: "Suspendu", closed: "Terminé" };

export default function ClientDetailPage({ params }: { params: { id: string } }) {
  const { go } = useDemo();
  const [client, setClient] = useState<ClientDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const res = await apiFetch<{ client: ClientDetail }>(`/api/clients/${params.id}`);
      if (!res.ok) setError(res.error.message);
      else setClient(res.data.client);
      setLoading(false);
    })();
  }, [params.id]);

  if (loading) return <><Head title="Client" sub="Chargement…" /><div className="card"><div className="empty">Chargement du dossier client…</div></div></>;
  if (error || !client) {
    return (
      <>
        <Head title="Client introuvable" sub={error || "Ce dossier client n'existe pas."} />
        <div className="card">
          <button className="bp" onClick={() => go("clients")}>Retour aux clients</button>
        </div>
      </>
    );
  }

  return (
    <>
      <Head
        title={client.name}
        sub={`${client.city || "—"} — Algérie`}
        bc={<><a onClick={() => go("clients")}>Clients</a> / {client.name}</>}
      />
      <div className="grid two">
        <div className="card">
          <h2>Coordonnées & interlocuteurs</h2>
          {[
            ["Ville", client.city || "Non renseigné"],
            ["Interlocuteur", client.contact || "Non renseigné"],
            ["E-mail", client.email || "Non renseigné"],
            ["Téléphone", client.phone || "Non renseigné"],
          ].map((x) => (
            <div className="row" key={x[0]}>
              <span className="mu">{x[0]}</span>
              <span>{x[1]}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <h2>Situation financière</h2>
          <div className="row">
            <span className="mu">Valeur des contrats</span>
            <b>{fmt(client.contractsTotal || 0)}</b>
          </div>
          <div className="row">
            <span className="mu">Net restant dû</span>
            <b>{fmt(0)}</b>
          </div>
          <div className="sm mu" style={{ marginTop: 8 }}>Le solde réel sera calculé à partir des factures/payements enregistrés (Phase 3/4).</div>
        </div>
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <h2>Projets & contrats</h2>
        <Tbl
          h={["Projet", "Référence contrat", "Valeur", "Statut"]}
          rows={client.projects.map((p) => ({
            go: () => go("project", p.id),
            c: [p.name, p.contractRef || "—", fmt(Number(p.amountHt)), <B key="st" st={statusLabel[p.status] || p.status} />],
          }))}
        />
      </div>
    </>
  );
}
