"use client";

import { useEffect, useState } from "react";
import { useDemo } from "@/lib/store";
import { Head, Tbl } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";

type Inv = { id: string; publicNumber: string | null; rejectionReason: string | null; project: { name: string } };

export default function ValidationRejectedPage() {
  const { go } = useDemo();
  const [items, setItems] = useState<Inv[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { (async () => {
    const res = await apiFetch<{ invoices: Inv[] }>("/api/invoices?status=REJECTED");
    if (res.ok) setItems(res.data.invoices);
    setLoading(false);
  })(); }, []);

  return (
    <>
      <Head title="Factures rejetées" />
      <div className="card">
        {loading ? <div className="empty">Chargement…</div> : <Tbl h={["N°", "Projet", "Motif"]} rows={items.map((i) => ({ go: () => go("invoice", i.id), c: [i.publicNumber || i.id.slice(-6).toUpperCase(), i.project?.name || "—", i.rejectionReason || "—"] }))} empty="Aucune facture rejetée." />}
      </div>
    </>
  );
}
