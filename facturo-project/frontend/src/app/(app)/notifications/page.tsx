"use client";

import { useCallback, useEffect, useState } from "react";
import { useDemo } from "@/lib/store";
import { Head } from "@/components/ui/Bits";
import { apiFetch } from "@/lib/api-client";

type Notif = { id: string; title: string; message: string; readAt: string | null; createdAt: string; entityType: string | null; entityId: string | null };

export default function NotificationsPage() {
  const { user } = useDemo();
  const [items, setItems] = useState<Notif[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<{ notifications: Notif[] }>("/api/notifications");
    if (!res.ok) setError(res.error.message); else setItems(res.data.notifications);
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);
  if (!user) return null;

  const markRead = async (id: string) => {
    await apiFetch(`/api/notifications/${id}/read`, { method: "POST" });
    await load();
  };

  return (
    <>
      <Head title="Notifications" />
      <div className="card">
        {loading ? <div className="empty">Chargement…</div> : null}
        {error ? <div className="empty" style={{ color: "var(--er)" }}>{error}</div> : null}
        {!loading && !error && items.length ? (
          items.map((n) => (
            <div className="row" key={n.id} style={n.readAt ? { opacity: 0.5 } : undefined}>
              <span><b>{n.title}</b> — {n.message}</span>
              <button className="bl" onClick={() => markRead(n.id)}>{n.readAt ? "Lu" : "Marquer lu"}</button>
            </div>
          ))
        ) : null}
        {!loading && !error && !items.length ? <div className="empty">Aucune notification.</div> : null}
      </div>
    </>
  );
}
