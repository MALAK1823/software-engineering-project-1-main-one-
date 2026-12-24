"use client";

import { useCallback, useEffect, useState } from "react";
import { useDemo } from "@/lib/store";
import { Head, Tbl } from "@/components/ui/Bits";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api-client";

type Doc = { id: string; name: string; kind: string; size: number; createdAt: string; client?: { id: string; name: string } | null; project?: { id: string; name: string } | null };
type Client = { id: string; name: string };
type Project = { id: string; name: string; clientId: string };

const KIND_LABELS: Record<string, string> = { CONTRACT: "Contrat", PV: "PV", ADMIN_ORDER: "Ordre administratif", DELIVERY_NOTE: "Bon de livraison", INVOICE_ATTACHMENT: "Pièce facture", SUPPORTING_DOCUMENT: "Justificatif", OTHER: "Document" };

export default function DocumentsPage() {
  const { toast } = useDemo();
  const [docs, setDocs] = useState<Doc[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    const [d, c, p] = await Promise.all([
      apiFetch<{ documents: Doc[] }>("/api/documents"),
      apiFetch<{ clients: Client[] }>("/api/clients"),
      apiFetch<{ projects: Project[] }>("/api/projects"),
    ]);
    if (!d.ok) setError(d.error.message); else setDocs(d.data.documents);
    if (c.ok) setClients(c.data.clients);
    if (p.ok) setProjects(p.data.projects);
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const downloadDoc = async (id: string, name: string) => {
    try {
      const res = await fetch(`/api/documents/${id}/download`, { cache: "no-store" });
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        toast(j?.error?.message || "Téléchargement impossible.", true);
        return;
      }
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch {
      toast("Téléchargement impossible.", true);
    }
  };

  return (
    <>
      <Head
        title="Documents & archives"
        sub="Documents classés par client et projet"
        action={
          <label className="bp uploadbtn">
            <Icon name="upload" className="icon-sm" /> Ajouter un document
            <input
              type="file"
              hidden
              multiple
              onChange={(e) => {
                const picked = [...(e.target.files || [])];
                e.target.value = "";
                if (!picked.length) { toast("Choisissez un fichier.", true); return; }
                setFiles(picked);
                setOpen(true);
              }}
            />
          </label>
        }
      />
      <div className="card">
        {loading ? <div className="empty">Chargement…</div> : null}
        {error ? <div className="empty" style={{ color: "var(--er)" }}>{error}</div> : null}
        {!loading && !error ? (
          <Tbl
            h={["Document", "Catégorie", "Client", "Projet", "Date", "Taille", "Action"]}
            rows={docs.map((d) => ({
              c: [
                d.name,
                KIND_LABELS[d.kind] || d.kind,
                d.client?.name || "—",
                d.project?.name || "Non classé",
                new Date(d.createdAt).toLocaleDateString("fr-FR"),
                `${Math.max(1, Math.round(d.size / 1024))} Ko`,
                <button key="dl" onClick={() => downloadDoc(d.id, d.name)}>
                  <Icon name="download" className="icon-sm" /> Télécharger
                </button>,
              ],
            }))}
            empty="Aucun document."
          />
        ) : null}
      </div>
      <p className="sm mu" style={{ marginTop: 10 }}>
        Les fichiers sont stockés côté serveur (stockage local applicatif). Les règles de rétention BK FIRE restent à valider.
      </p>
      {open ? (
        <Modal
          title="Classer un document"
          onClose={() => (saving ? null : setOpen(false))}
          onSubmit={async (fd) => {
            setSaving(true);
            try {
              for (const file of files) {
                const form = new FormData();
                form.append("file", file);
                const clientId = String(fd.get("clientId") || "");
                const projectId = String(fd.get("projectId") || "");
                const kind = String(fd.get("kind") || "OTHER");
                if (clientId) form.append("clientId", clientId);
                if (projectId) form.append("projectId", projectId);
                form.append("kind", kind);
                const res = await fetch("/api/documents", { method: "POST", body: form });
                const payload = await res.json().catch(() => null);
                if (!res.ok || !payload?.ok) throw new Error(payload?.error?.message || "Téléversement impossible.");
              }
              toast(files.length > 1 ? "Documents téléversés." : "Document téléversé.");
              setOpen(false);
              setFiles([]);
              await load();
            } catch (e: any) {
              toast(e?.message || "Téléversement impossible.", true);
            } finally {
              setSaving(false);
            }
          }}
        >
          <label className="fmodal-field">
            Client
            <select name="clientId" defaultValue="">
              <option value="">Sans client</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="fmodal-field">
            Projet
            <select name="projectId" defaultValue="">
              <option value="">Sans projet</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <label className="fmodal-field">
            Catégorie
            <select name="kind" defaultValue="SUPPORTING_DOCUMENT">
              <option value="CONTRACT">Contrat</option>
              <option value="ADMIN_ORDER">Ordre administratif</option>
              <option value="PV">PV</option>
              <option value="DELIVERY_NOTE">Bon de livraison</option>
              <option value="INVOICE_ATTACHMENT">Pièce facture</option>
              <option value="SUPPORTING_DOCUMENT">Justificatif</option>
              <option value="OTHER">Autre</option>
            </select>
          </label>
          <p>{files.map((f, i) => <span key={i}>{f.name}{i < files.length - 1 ? <br /> : null}</span>)}</p>
        </Modal>
      ) : null}
    </>
  );
}
