"use client";

import { useCallback, useEffect, useState } from "react";
import { useDemo } from "@/lib/store";
import { fmt } from "@/data/demo";
import { B, Head, Tbl } from "@/components/ui/Bits";
import { Icon } from "@/components/ui/Icon";
import { Modal, ModalField } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api-client";

type WS = {
  id: string; label: string; progressPct: number | null; amountHt: number | null; createdAt: string;
  project: { id: string; name: string; client: { name: string } };
};
type ProjectOpt = { id: string; name: string };

export default function SituationsPage() {
  const { user, toast } = useDemo();
  const [items, setItems] = useState<WS[]>([]);
  const [projects, setProjects] = useState<ProjectOpt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [ws, pr] = await Promise.all([
      apiFetch<{ workStatements: WS[] }>("/api/work-statements"),
      apiFetch<{ projects: ProjectOpt[] }>("/api/projects"),
    ]);
    if (!ws.ok) setError(ws.error.message); else setItems(ws.data.workStatements);
    if (pr.ok) setProjects(pr.data.projects);
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);
  if (!user) return null;

  return (
    <>
      <Head
        title="Attachements & situations de travaux"
        sub="Les situations enregistrées alimentent la facturation progressive"
        action={["prep", "chan", "adm"].includes(user.r) ? (
          <button className="bp" onClick={() => setOpen(true)}>
            <Icon name="plus" className="icon-sm" /> Nouvelle situation
          </button>
        ) : null}
      />
      <div className="card">
        {loading ? <div className="empty">Chargement des situations…</div> : null}
        {error ? <div className="empty" style={{ color: "var(--er)" }}>{error}</div> : null}
        {!loading && !error ? (
          <Tbl
            h={["Référence", "Projet", "Désignation", "Montant", "Avancement", "Statut"]}
            rows={items.map((a) => ({
              c: [
                <b key="id">{a.id.slice(-6).toUpperCase()}</b>,
                a.project?.name || "—",
                a.label,
                a.amountHt != null ? fmt(Number(a.amountHt)) : "—",
                a.progressPct != null ? `${Number(a.progressPct)}%` : "—",
                <B key="st" st="Enregistrée" />,
              ],
            }))}
            empty="Aucune situation enregistrée."
          />
        ) : null}
      </div>
      {open ? (
        <Modal
          title="Créer une situation de travaux"
          onClose={() => (saving ? null : setOpen(false))}
          onSubmit={async (fd) => {
            setSaving(true);
            const res = await apiFetch<{ workStatement: { id: string } }>("/api/work-statements", {
              method: "POST",
              body: JSON.stringify({
                projectId: String(fd.get("projectId") || ""),
                amountHt: Number(fd.get("amount")),
                progressPct: Number(fd.get("progress")),
                label: String(fd.get("label") || ""),
              }),
            });
            setSaving(false);
            if (!res.ok) { toast(res.error.message, true); return; }
            toast("Situation enregistrée.");
            setOpen(false);
            await load();
          }}
        >
          <label className="fmodal-field">
            Projet
            <select name="projectId" required defaultValue="">
              <option value="" disabled>Choisir un projet</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <ModalField label="Montant de la situation (DA)" name="amount" type="number" required min="0.01" step="0.01" />
          <ModalField label="Avancement (%)" name="progress" type="number" defaultValue="0" required min={0} max={100} />
          <ModalField label="Désignation / période" name="label" defaultValue="Situation de travaux" required />
        </Modal>
      ) : null}
    </>
  );
}
