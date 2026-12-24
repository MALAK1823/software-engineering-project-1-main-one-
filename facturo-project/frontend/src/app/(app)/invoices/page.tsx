"use client";

import { useEffect, useState } from "react";
import { useDemo } from "@/lib/store";
import { fmt } from "@/data/demo";
import { Head, IH, Kpi, Tbl } from "@/components/ui/Bits";
import { B } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";

type Invoice = { id: string; publicNumber: string | null; status: string; statusLabel: string; netToPay: number; issueDate: string | null; project: { name: string }; client: { name: string } };

export default function InvoicesPage() {
  const { user, go } = useDemo();
  const [q, setQ] = useState("");
  const [f, setF] = useState("");
  const [items, setItems] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { (async () => {
    const res = await apiFetch<{ invoices: Invoice[] }>("/api/invoices");
    if (!res.ok) setError(res.error.message); else setItems(res.data.invoices);
    setLoading(false);
  })(); }, []);

  if (!user) return null;
  const query = q.toLowerCase();
  const list = items.filter((i) => ((i.publicNumber || i.id) + " " + i.project?.name + " " + i.client?.name).toLowerCase().includes(query) && (!f || i.status === f));
  const counts = (s: string) => items.filter((i) => i.status === s).length;

  return (
    <>
      <Head
        title="Factures"
        sub="Toutes les factures"
        action={user.r === "prep" ? <button className="bp" onClick={() => go("new")}>+ Créer une facture</button> : null}
      />
      <div className="grid k" style={{ gridTemplateColumns: "repeat(4,minmax(0,1fr))", marginBottom: 18 }}>
        {[["DRAFT","Brouillon"],["PENDING_VALIDATION","En attente de validation"],["REJECTED","Rejetée"],["ISSUED","Émise"]].map(([st, label]) => (
          <Kpi key={st} label={label} value={counts(st)} />
        ))}
      </div>
      <div className="tool">
        <input id="q" placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select id="fl" value={f} onChange={(e) => setF(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="DRAFT">Brouillon</option>
          <option value="PENDING_VALIDATION">En attente de validation</option>
          <option value="VALIDATED">Validée</option>
          <option value="REJECTED">Rejetée</option>
          <option value="ISSUED">Émise</option>
          <option value="PARTIALLY_PAID">Partiellement payée</option>
          <option value="PAID">Payée</option>
        </select>
      </div>
      <div className="card" id="ls">
        {loading ? <div className="empty">Chargement…</div> : null}
        {error ? <div className="empty" style={{ color: "var(--er)" }}>{error}</div> : null}
        {!loading && !error ? (
          <Tbl
            h={IH}
            rows={list.map((i) => ({ go: () => go("invoice", i.id), c: [<b key="id">{i.publicNumber || `Brouillon ${i.id.slice(-6).toUpperCase()}`}</b>, i.project?.name || "—", i.issueDate ? new Date(i.issueDate).toLocaleDateString("fr-FR") : "—", fmt(Number(i.netToPay)), <B key="st" st={i.statusLabel} />] }))}
            empty="Aucune facture."
          />
        ) : null}
      </div>
    </>
  );
}
