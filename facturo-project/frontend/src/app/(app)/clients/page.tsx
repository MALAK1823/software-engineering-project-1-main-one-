"use client";

import { useCallback, useEffect, useState } from "react";
import { useDemo } from "@/lib/store";
import { fmt } from "@/data/demo";
import { Head, Tbl } from "@/components/ui/Bits";
import { Icon } from "@/components/ui/Icon";
import { Modal, ModalField } from "@/components/ui/Modal";
import { apiFetch } from "@/lib/api-client";

type ClientRow = {
  id: string;
  name: string;
  city: string | null;
  projectsCount: number;
  contractsTotal: number;
};

export default function ClientsPage() {
  const { user, go, toast } = useDemo();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [rowsData, setRowsData] = useState<ClientRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await apiFetch<{ clients: ClientRow[] }>("/api/clients");
    if (!res.ok) {
      setError(res.error.message);
      setRowsData([]);
    } else {
      setRowsData(res.data.clients);
    }
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  if (!user) return null;

  const query = q.toLowerCase();
  const rows = rowsData
    .filter((x) => x.name.toLowerCase().includes(query) || (x.city || "").toLowerCase().includes(query))
    .map((x) => ({
      go: () => go("client", x.id),
      c: [<b key="n">{x.name}</b>, x.city || "—", x.projectsCount, fmt(x.contractsTotal)],
    }));

  return (
    <>
      <Head
        title="Clients"
        sub="Entreprises clientes de BK FIRE"
        action={
          ["prep", "resp", "adm"].includes(user.r) ? (
            <button className="bp" onClick={() => setOpen(true)}>
              <Icon name="plus" className="icon-sm" /> Ajouter un client
            </button>
          ) : null
        }
      />
      <div className="tool">
        <input id="q" placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="card" id="ls">
        {loading ? <div className="empty">Chargement des clients…</div> : null}
        {error ? <div className="empty" style={{ color: "var(--er)" }}>{error}</div> : null}
        {!loading && !error ? <Tbl h={["Client", "Ville", "Projets", "Contrats"]} rows={rows} /> : null}
      </div>
      {open ? (
        <Modal
          title="Créer un dossier client"
          onClose={() => (saving ? null : setOpen(false))}
          onSubmit={async (fd) => {
            setSaving(true);
            const res = await apiFetch<{ client: { id: string } }>("/api/clients", {
              method: "POST",
              body: JSON.stringify({
                name: String(fd.get("name") || ""),
                city: String(fd.get("city") || ""),
                address: String(fd.get("address") || ""),
                contact: String(fd.get("contact") || ""),
                email: String(fd.get("email") || ""),
                phone: String(fd.get("phone") || ""),
                nif: String(fd.get("nif") || ""),
                nis: String(fd.get("nis") || ""),
                rc: String(fd.get("rc") || ""),
                ai: String(fd.get("ai") || ""),
              }),
            });
            setSaving(false);
            if (!res.ok) { toast(res.error.message, true); return; }
            toast("Client créé.");
            setOpen(false);
            await load();
          }}
        >
          <ModalField label="Raison sociale" name="name" required />
          <ModalField label="Ville" name="city" />
          <ModalField label="Adresse" name="address" />
          <ModalField label="Interlocuteur" name="contact" />
          <ModalField label="E-mail" name="email" type="email" />
          <ModalField label="Téléphone" name="phone" type="tel" />
          <ModalField label="NIF" name="nif" />
          <ModalField label="NIS" name="nis" />
          <ModalField label="RC" name="rc" />
          <ModalField label="Article d'imposition (AI)" name="ai" />
        </Modal>
      ) : null}
    </>
  );
}
