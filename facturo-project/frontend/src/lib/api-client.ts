export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: { code: string; message: string; details?: unknown } };

export async function apiFetch<T>(url: string, init?: RequestInit): Promise<ApiResult<T>> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    cache: "no-store",
  });
  const payload = (await res.json().catch(() => null)) as ApiResult<T> | null;
  if (!payload) return { ok: false, error: { code: "INVALID_RESPONSE", message: "Réponse serveur invalide." } };
  return payload;
}
