"use client";

import { useCallback, useEffect, useState } from "react";
import { useDemo } from "@/lib/store";
import { fmt } from "@/data/demo";
import { B, Head, Kpi } from "@/components/ui/Bits";
import { Icon } from "@/components/ui/Icon";
import { Modal, ModalField } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api-client";

type ProjectRow = {
  id: string; name: string; status: "active" | "suspended" | "closed";
  amountHt: number; progressPct: number; contractType: string | null; location: string | null;
  client: { id: string; name: string };
};
type ClientOpt = { id: string; name: string };

const statusLabel: Record<string, string> = { active: "En cours", suspended: "Suspendu", closed: "Terminé" };

export default function ProjectsPage() {
  const { user, go, toast } = useDemo();
  const [q, setQ] = useState("");
  const [f, setF] = useState("");
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<ProjectRow[]>([]);
  const [clients, setClients] = useState<ClientOpt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [pr, cr] = await Promise.all([
      apiFetch<{ projects: ProjectRow[] }>("/api/projects"),
      apiFetch<{ clients: ClientOpt[] }>("/api/clients"),
    ]);
    if (!pr.ok) setError(pr.error.message); else setItems(pr.data.projects);
    if (cr.ok) setClients(cr.data.clients);
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);
  if (!user) return null;

  const ch = user.r === "chan";
  const query = q.toLowerCase();
  const list = items.filter((p) => p.name.toLowerCase().includes(query) && (!f || p.status === f));

  return (
    <>
      <Head
        title={ch ? "Mes projets" : "Projets & contrats"}
        sub=""
        action={
          ["prep", "resp", "adm"].includes(user.r) ? (
            <button className="bp" onClick={() => setOpen(true)}>
              <Icon name="plus" className="icon-sm" /> Créer un projet
            </button>
          ) : null
        }
      />
      <div className="grid k" style={{ marginBottom: 18 }}>
        <Kpi label="Projets affectés" value={items.length} />
        <Kpi label="En cours" value={items.filter((p) => p.status === "active").length} />
        <Kpi label="Terminés" value={items.filter((p) => p.status === "closed").length} />
      </div>
      <div className="tool">
        <input id="q" placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select id="fl" value={f} onChange={(e) => setF(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="active">En cours</option>
          <option value="closed">Terminé</option>
          <option value="suspended">Suspendu</option>
        </select>
      </div>
      <div className="card" id="ls">
        {loading ? <div className="empty">Chargement des projets…</div> : null}
        {error ? <div className="empty" style={{ color: "var(--er)" }}>{error}</div> : null}
        {!loading && !error && list.length === 0 ? <div className="empty">Aucun projet pour ce filtre.</div> : null}
        {!loading && !error && list.length > 0 ? (
          <div className="projectgrid">
            {list.map((p) => (
              <div className="card projectcard" key={p.id} onClick={() => go("project", p.id)}>
                <div className="sm mu">
                  {(p.contractType || "Projet").toUpperCase()} · {(p.location || "Algérie").toUpperCase()} <span style={{ float: "right" }}>·</span>
                </div>
                <h3>{p.name}</h3>
                <div className="sm mu">{p.client?.name || "—"}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14 }}>
                  <div>
                    {ch ? null : (
                      <>
                        <div className="sm mu">Montant du contrat</div>
                        <div className="amount">{fmt(Number(p.amountHt))}</div>
                      </>
                    )}
                  </div>
                  <B st={statusLabel[p.status] || p.status} />
                </div>
                <div className="row sm">
                  <span>Avancement</span>
                  <b>{Number(p.progressPct)}%</b>
                </div>
                <div className="bar">
                  <i style={{ width: `${Number(p.progressPct)}%`, background: Number(p.progressPct) === 100 ? "var(--ok)" : "var(--o)" }}></i>
                </div>
                <div className="sm mu">—</div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
      {open ? (
        <Modal
          title="Créer un projet et son contrat"
          onClose={() => (saving ? null : setOpen(false))}
          onSubmit={async (fd) => {
            setSaving(true);
            const res = await apiFetch<{ project: { id: string } }>("/api/projects", {
              method: "POST",
              body: JSON.stringify({
                name: String(fd.get("name") || ""),
                clientId: String(fd.get("clientId") || ""),
                amountHt: Number(fd.get("amount")),
                contractRef: String(fd.get("ref") || ""),
                contractDate: String(fd.get("date") || ""),
                contractType: String(fd.get("type") || "Mixte"),
                advanceMode: String(fd.get("mode") || "percentage"),
                advancePct: Number(fd.get("pct")),
                advanceFixed: Number(fd.get("fixed") || 0),
                retentionEnabled: fd.get("retention") === "on",
                retentionPct: Number(fd.get("retentionPct") || 0),
                stampEnabled: fd.get("stamp") === "on",
              }),
            });
            setSaving(false);
            if (!res.ok) { toast(res.error.message, true); return; }
            toast("Projet créé.");
            setOpen(false);
            await load();
          }}
        >
          <ModalField label="Nom du projet" name="name" required />
          <label className="fmodal-field">
            Client
            <select name="clientId" required defaultValue="">
              <option value="" disabled>Choisir un client</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <ModalField label="Valeur contractuelle (DA)" name="amount" type="number" required min={1} step="0.01" />
          <ModalField label="Référence du contrat" name="ref" />
          <ModalField label="Date de signature" name="date" type="date" />
          <label className="fmodal-field">
            Nature
            <select name="type" defaultValue="Mixte">
              <option>Fabrication</option>
              <option>Installation</option>
              <option>Mixte</option>
            </select>
          </label>
          <label className="fmodal-field">
            Mode de récupération
            <select name="mode" defaultValue="percentage">
              <option value="percentage">Pourcentage de chaque situation</option>
              <option value="fixed">Montant fixe par situation</option>
            </select>
          </label>
          <ModalField label="Pourcentage de récupération (%)" name="pct" type="number" defaultValue="50" required min={0} max={100} step="0.01" />
          <ModalField label="Montant fixe par situation (DA)" name="fixed" type="number" defaultValue="0" min={0} step="0.01" />
          <label className="fmodal-check">
            <input type="checkbox" name="retention" /> Activer la retenue de garantie (optionnel)
          </label>
          <ModalField label="Taux de retenue (%)" name="retentionPct" type="number" defaultValue="0" min={0} max={100} step="0.01" />
          <label className="fmodal-check">
            <input type="checkbox" name="stamp" /> Droit de timbre applicable (optionnel)
          </label>
        </Modal>
      ) : null}
    </>
  );
}
