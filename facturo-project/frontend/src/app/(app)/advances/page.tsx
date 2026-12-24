"use client";

import { useCallback, useEffect, useState } from "react";
import { useDemo } from "@/lib/store";
import { fmt, todayISO } from "@/data/demo";
import { Head, Tbl } from "@/components/ui/Bits";
import { Icon } from "@/components/ui/Icon";
import { Modal, ModalField } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api-client";

type Advance = { id: string; amount: number; date: string; reference: string | null; recoveredAmount: number; remainingAmount: number; project: { id: string; name: string }; client: { id: string; name: string } };
type Project = { id: string; name: string; client: { name: string } };

export default function AdvancesPage() {
  const { toast } = useDemo();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Advance[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    const [a, p] = await Promise.all([apiFetch<{ advances: Advance[] }>("/api/advances"), apiFetch<{ projects: Project[] }>("/api/projects")]);
    if (!a.ok) setError(a.error.message); else setItems(a.data.advances);
    if (p.ok) setProjects(p.data.projects);
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  // summary by project
  const byProject = new Map<string, { name: string; received: number; recovered: number }>();
  for (const a of items) {
    const k = a.project.id;
    const cur = byProject.get(k) || { name: a.project.name, received: 0, recovered: 0 };
    cur.received += Number(a.amount); cur.recovered += Number(a.recoveredAmount);
    byProject.set(k, cur);
  }

  return (
    <>
      <Head
        title="Avances & récupération"
        sub="Avances réellement reçues, récupérations enregistrées et solde disponible"
        action={<button className="bp" onClick={() => setOpen(true)}><Icon name="plus" className="icon-sm" /> Enregistrer une avance</button>}
      />
      <div className="card">
        {loading ? <div className="empty">Chargement…</div> : null}
        {error ? <div className="empty" style={{ color: "var(--er)" }}>{error}</div> : null}
        {!loading && !error ? (
          <Tbl
            h={["Projet / contrat", "Avance reçue", "Récupérée", "Disponible"]}
            rows={[...byProject.entries()].map(([id, v]) => ({ c: [v.name, fmt(v.received), fmt(v.recovered), <b key={id}>{fmt(Math.max(0, v.received - v.recovered))}</b>] }))}
            empty="Aucune avance enregistrée."
          />
        ) : null}
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <h2>Historique des avances reçues</h2>
        <Tbl
          h={["Date", "Projet", "Montant", "Référence"]}
          rows={items.map((a) => ({ c: [new Date(a.date).toLocaleDateString("fr-FR"), a.project?.name || "—", fmt(Number(a.amount)), a.reference || "—"] }))}
          empty="Aucune avance enregistrée."
        />
      </div>
      <p className="sm mu" style={{ marginTop: 10 }}>
        Les brouillons et les factures rejetées ne consomment pas l&apos;avance disponible. La récupération appliquée aux factures reste configurable (règle BK FIRE en attente de validation).
      </p>
      {open ? (
        <Modal
          title="Enregistrer une avance reçue"
          onClose={() => (saving ? null : setOpen(false))}
          onSubmit={async (fd) => {
            setSaving(true);
            const res = await apiFetch<{ advance: { id: string } }>("/api/advances", { method: "POST", body: JSON.stringify({ projectId: String(fd.get("projectId") || ""), amount: Number(fd.get("amount")), date: String(fd.get("date") || todayISO()), reference: String(fd.get("ref") || "") }) });
            setSaving(false);
            if (!res.ok) { toast(res.error.message, true); return; }
            toast("Avance enregistrée.");
            setOpen(false);
            await load();
          }}
        >
          <label className="fmodal-field">Projet / contrat
            <select name="projectId" required defaultValue="">
              <option value="" disabled>Choisir un projet</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name} — {p.client?.name || ""}</option>)}
            </select>
          </label>
          <ModalField label="Montant reçu (DA)" name="amount" type="number" required min="0.01" step="0.01" />
          <ModalField label="Date de réception" name="date" type="date" defaultValue={todayISO()} required />
          <ModalField label="Référence" name="ref" />
        </Modal>
      ) : null}
    </>
  );
}
