"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  advanceAvailable,
  advanceRecovered,
  countsFinancially,
  createInitialState,
  createWizard,
  creditTotal,
  due,
  net,
  nextInvoiceId,
  situationAvailable,
  ttc,
  wizardTotals,
  type Cfg,
  type ClientMeta,
  type DemoState,
  type DocItem,
  type Invoice,
  type Notification,
  type Project,
  type Role,
  type User,
  type Wizard,
} from "@/data/demo";
import { RN } from "@/data/demo";
import { routeFor } from "@/components/layout/nav";

// P0: demo business-data localStorage persistence removed.
const THEME_KEY = "facturo_theme";

export type ToastItem = { id: number; msg: string; error?: boolean };
export type ReportFilters = { client: string; project: string; from: string; to: string; q: string };

export type NewClient = {
  name: string;
  city?: string;
  address?: string;
  contact?: string;
  email?: string;
  phone?: string;
  nif?: string;
  nis?: string;
  rc?: string;
  ai?: string;
};

export type NewProject = {
  name: string;
  client: number;
  amount: number;
  ref?: string;
  date?: string;
  type: string;
  mode: string;
  pct: number;
  fixed?: number;
  retention?: boolean;
  retentionPct?: number;
  stamp?: boolean;
};

export type NewAdvance = { p: number; amount: number; date: string; ref?: string };
export type NewSituation = { p: number; amount: number; progress: number; label: string };
export type NewCredit = { invoice: string; amount: number; date: string; reason: string };
export type NewUser = { name: string; email: string; phone: string; role: Role };

type DemoContextValue = {
  hydrated: boolean;
  db: DemoState;
  user: User | null;
  W: Wizard | null;
  theme: string;
  toasts: ToastItem[];
  RF: ReportFilters;
  setRF: (next: ReportFilters) => void;
  toast: (msg: string, error?: boolean) => void;
  go: (page: string, arg?: string | number) => void;
  login: (email: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
  switchRole: (email: string) => void;
  toggleTheme: () => void;
  setTheme: (mode: string) => void;
  setSt: (id: string, st: string) => void;
  decide: (id: string, ok: boolean, reason: string) => void;
  pay: (invoiceId: string, amount: number, mode: string, date: string) => boolean;
  markReminder: (id: string) => void;
  addClient: (data: NewClient) => boolean;
  addProject: (data: NewProject) => boolean;
  addAdvance: (data: NewAdvance) => boolean;
  addSituation: (data: NewSituation) => boolean;
  approveSituation: (id: string) => void;
  addCredit: (data: NewCredit) => boolean;
  addDocument: (doc: DocItem) => void;
  addUser: (data: NewUser) => boolean;
  toggleUser: (index: number) => void;
  markNotificationRead: (index: number) => void;
  saveSettings: (cfg: Cfg) => void;
  exportBackup: () => void;
  importBackup: (data: unknown) => boolean;
  newInv: () => void;
  initWizard: () => void;
  editInvoice: (id: string) => void;
  patchWizard: (patch: Partial<Wizard>) => void;
  cancelWizard: () => void;
  submitWizard: (submit: boolean) => void;
};

const DemoContext = createContext<DemoContextValue | null>(null);

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

function refreshDueNotificationsDraft(draft: DemoState) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  draft.INV.filter((i) => countsFinancially(i) && due(draft, i) > 0 && i.dueDate).forEach((i) => {
    const d = new Date((i.dueDate || "") + "T00:00:00");
    if (Number.isNaN(d.getTime())) return;
    const days = Math.round((d.getTime() - today.getTime()) / 86400000);
    if (days > 7) return;
    const key = "due:" + i.id + ":" + i.dueDate;
    if (draft.NT.some((n) => n.key === key)) return;
    draft.NT.unshift({
      key,
      r: ["resp", "prep"],
      m:
        days < 0
          ? `Échéance dépassée pour ${i.id} (${Math.abs(days)} jour(s) de retard).`
          : days === 0
            ? `Échéance aujourd’hui pour ${i.id}.`
            : `Échéance dans ${days} jour(s) pour ${i.id}.`,
      p: "invoice",
      a: i.id,
    });
  });
}

function loadSavedState(): DemoState {
  // P0 safety: never hydrate business records from localStorage demo fallback.
  // Real business data must come from backend APIs.
  return createInitialState();
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const initialRef = useRef<DemoState | null>(null);
  if (!initialRef.current) initialRef.current = createInitialState();

  const [db, setDb] = useState<DemoState>(initialRef.current);
  const [user, setUser] = useState<User | null>(null);
  const [W, setW] = useState<Wizard | null>(null);
  const [theme, setThemeState] = useState("light");
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [RF, setRF] = useState<ReportFilters>({ client: "", project: "", from: "", to: "", q: "" });

  const dbRef = useRef<DemoState>(db);
  const userRef = useRef<User | null>(null);
  const wizRef = useRef<Wizard | null>(null);
  const toastId = useRef(1);

  const toast = useCallback((msg: string, error = false) => {
    const id = toastId.current++;
    setToasts((list) => [...list, { id, msg, error }]);
    setTimeout(() => {
      setToasts((list) => list.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  const persist = useCallback((_draft: DemoState) => {
    // P0 safety: demo business data persistence disabled.
    // Real business data must come from backend APIs.
  }, []);

  const commit = useCallback(
    (draft: DemoState) => {
      dbRef.current = draft;
      setDb(draft);
      persist(draft);
    },
    [persist]
  );

  const apply = useCallback(
    (fn: (draft: DemoState) => void) => {
      const draft = clone(dbRef.current);
      fn(draft);
      commit(draft);
    },
    [commit]
  );

  const logDraft = useCallback((draft: DemoState, action: string) => {
    draft.LOG.unshift({ t: "À l’instant", u: userRef.current?.n || "Système", a: action });
  }, []);

  const go = useCallback(
    (page: string, arg?: string | number) => {
      router.push(typeof arg === 'string' && (page==='invoice'||page==='client'||page==='project') ? `${routeFor(page)}/${arg}` : routeFor(page));
    },
    [router]
  );

  const setTheme = useCallback((mode: string) => {
    setThemeState(mode);
    if (typeof document !== "undefined") document.documentElement.dataset.theme = mode;
    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [setTheme, theme]);

  // Initial restore: try real session first, then local demo storage.
  useEffect(() => {
    const loaded = loadSavedState();
    refreshDueNotificationsDraft(loaded);
    dbRef.current = loaded;
    setDb(loaded);
    persist(loaded);

    let th = "light";
    try {
      th = localStorage.getItem(THEME_KEY) || "light";
    } catch {
      // ignore
    }
    setThemeState(th);
    document.documentElement.dataset.theme = th;

    (async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const payload = await res.json().catch(() => null);
        if (res.ok && payload?.ok && payload.data?.user) {
          const u = payload.data.user as { email: string; name: string; role: Role; status: string };
          const mapped: User = { n: u.name, e: u.email, r: u.role, ph: "", a: u.status === "active" };
          userRef.current = mapped;
          setUser(mapped);
          setHydrated(true);
          return;
        }
      } catch {
        // API unavailable: no local demo session fallback.
      }
      userRef.current = null;
      setUser(null);
      setHydrated(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<string | null> => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.ok) {
        return payload?.error?.message || "Identifiants incorrects.";
      }
      const u = payload.data.user as { id: string; email: string; name: string; role: Role; status: string };
      const mapped: User = { n: u.name, e: u.email, r: u.role, ph: "", a: u.status === "active" };
      const draft = clone(dbRef.current);
      const idx = draft.USERS.findIndex((x) => x.e.toLowerCase() === u.email.toLowerCase());
      if (idx >= 0) draft.USERS[idx] = { ...draft.USERS[idx], ...mapped };
      else draft.USERS.unshift(mapped);
      commit(draft);
      userRef.current = mapped;
      setUser(mapped);
      // session is server-side; no local demo user persistence
      return null;
    } catch {
      return "Impossible de contacter le serveur. V\u00e9rifiez la configuration.";
    }
  }, [commit]);

  const logout = useCallback(async () => {
    try { await fetch("/api/auth/logout", { method: "POST" }); } catch { /* ignore */ }
    userRef.current = null;
    setUser(null);
    wizRef.current = null;
    setW(null);
    // session cookie cleared by server
    router.push("/");
  }, [router]);

  const switchRole = useCallback(
    (email: string) => {
      const u = dbRef.current.USERS.find((x) => x.e === email && x.a);
      if (!u) {
        toast("Compte de démonstration introuvable.", true);
        return;
      }
      userRef.current = u;
      setUser(u);
      // demo role switching disabled
      toast(`Mode démonstration : ${RN[u.r]}`);
      router.push("/dashboard");
    },
    [router, toast]
  );

  const setSt = useCallback(
    (id: string, st: string) => {
      const current = dbRef.current.INV.find((i) => i.id === id);
      if (!current) {
        toast("Facture introuvable.", true);
        return;
      }
      const allowed =
        (current.st === "Validée" && st === "Émise") ||
        (["Brouillon", "Rejetée"].includes(current.st) && st === "En attente de validation");
      if (!allowed) {
        toast("Transition de statut non autorisée.", true);
        return;
      }
      apply((draft) => {
        const i = draft.INV.find((x) => x.id === id);
        if (!i) return;
        i.st = st as Invoice["st"];
        if (st === "En attente de validation") delete i.why;
        logDraft(draft, "A passé " + id + " à « " + st + " »");
        if (st === "En attente de validation") {
          draft.NT.unshift({ r: ["val"], m: id + " attend votre validation.", p: "invoice", a: id });
        }
      });
      toast("Statut mis à jour : " + st);
      router.push(routeFor("invoice", id));
    },
    [apply, logDraft, router, toast]
  );

  const decide = useCallback(
    (id: string, ok: boolean, reason: string) => {
      const current = dbRef.current.INV.find((i) => i.id === id);
      if (!current || current.st !== "En attente de validation") {
        toast("Cette facture n’est plus en attente de décision.", true);
        return;
      }
      const w = String(reason || "").trim();
      if (!ok && !w) {
        toast("Le motif du rejet est obligatoire.", true);
        return;
      }
      apply((draft) => {
        const i = draft.INV.find((x) => x.id === id);
        if (!i) return;
        if (!ok) {
          i.rejectionHistory = i.rejectionHistory || [];
          i.rejectionHistory.push({
            version: "V" + ((i.versions || []).length + 1),
            reason: w,
            date: new Date().toLocaleString("fr-FR"),
            by: userRef.current?.n || "Valideur",
          });
        }
        if (ok) {
          i.st = "Validée";
          logDraft(draft, "A approuvé " + id);
          draft.NT.unshift({ r: ["prep"], m: id + " a été validée : prête à émettre.", p: "invoice", a: id });
        } else {
          i.st = "Rejetée";
          i.why = w;
          logDraft(draft, "A rejeté " + id + " — motif : " + w);
          draft.NT.unshift({ r: ["prep"], m: id + " rejetée : " + w, p: "invoice", a: id });
        }
        i.decisions = i.decisions || [];
        const currentVersion = "V" + Math.max(1, (i.versions || []).length + 1);
        i.decisions.push({
          version: currentVersion,
          date: new Date().toISOString(),
          user: userRef.current?.n || "Valideur",
          action: ok ? "Approuvée" : "Rejetée",
          reason: ok ? "Approbation du valideur" : w,
          total: net(draft, i),
        });
      });
      toast(ok ? "Facture approuvée." : "Facture rejetée, renvoyée au préparateur.");
      router.push(routeFor("invoice", id));
    },
    [apply, logDraft, router, toast]
  );

  const pay = useCallback(
    (invoiceId: string, amount: number, mode: string, date: string): boolean => {
      const i = dbRef.current.INV.find((x) => x.id === invoiceId);
      if (!i || !["Émise", "Partiellement payée"].includes(i.st)) {
        toast("Sélectionnez une facture émise.", true);
        return false;
      }
      if (!(amount > 0)) {
        toast("Saisissez un montant valide.", true);
        return false;
      }
      if (amount > due(dbRef.current, i)) {
        toast("Montant supérieur au reste à payer.", true);
        return false;
      }
      apply((draft) => {
        const inv = draft.INV.find((x) => x.id === invoiceId);
        if (!inv) return;
        inv.paid = (+inv.paid || 0) + amount;
        inv.st = due(draft, inv) <= 0 ? "Payée" : "Partiellement payée";
        draft.PAYMENTS.push({
          invoice: inv.id,
          project: inv.p,
          date: date || new Date().toISOString().slice(0, 10),
          amount,
          mode: mode || "Virement",
        });
        logDraft(draft, "A enregistré un règlement de " + amount.toLocaleString("fr-FR") + " DA sur " + inv.id);
        refreshDueNotificationsDraft(draft);
      });
      toast("Règlement enregistré.");
      router.push(routeFor("invoice", invoiceId));
      return true;
    },
    [apply, logDraft, router, toast]
  );

  const markReminder = useCallback(
    (id: string) => {
      if (!dbRef.current.INV.some((i) => i.id === id)) return;
      apply((draft) => {
        const i = draft.INV.find((x) => x.id === id);
        if (!i) return;
        i.reminders = i.reminders || [];
        i.reminders.push({
          date: new Date().toLocaleString("fr-FR"),
          by: userRef.current?.n || "Utilisateur",
          channel: "Manuel",
          note: "Relance effectuée",
        });
        logDraft(draft, "A relancé la facture " + id);
      });
      router.push(routeFor("relances"));
    },
    [apply, logDraft, router]
  );

  const addClient = useCallback(
    (data: NewClient): boolean => {
      const n = data.name.trim();
      if (!n) {
        toast("La raison sociale est obligatoire.", true);
        return false;
      }
      apply((draft) => {
        draft.CL.push(n);
        draft.CI.push(data.city || "—");
        const meta: ClientMeta = {
          address: data.address || "",
          contact: data.contact || "",
          email: data.email || "",
          phone: data.phone || "",
          legal: { nif: data.nif || "", nis: data.nis || "", rc: data.rc || "", ai: data.ai || "" },
        };
        draft.CLIENT_META.push(meta);
        logDraft(draft, "A créé le client " + n);
      });
      router.push(routeFor("clients"));
      return true;
    },
    [apply, logDraft, router, toast]
  );

  const addProject = useCallback(
    (data: NewProject): boolean => {
      if (!data.name.trim() || !(data.amount > 0) || !dbRef.current.CL[data.client] || data.pct < 0 || data.pct > 100) {
        toast("Vérifiez les champs obligatoires.", true);
        return false;
      }
      apply((draft) => {
        const p: Project = {
          n: data.name.trim(),
          c: data.client,
          t: data.type,
          loc: "Algérie",
          amt: data.amount,
          adv: 0,
          advancePct: data.pct,
          advanceMode: data.mode,
          advanceFixed: data.fixed || 0,
          contractRef: data.ref || "",
          contractDate: data.date || "",
          paymentTerms: draft.cfg.paymentTerms,
          prog: 0,
          st: "En cours",
          ch: "",
          d: "À définir",
          retentionEnabled: Boolean(data.retention),
          retentionPct: data.retentionPct || 0,
          stampEnabled: Boolean(data.stamp),
        };
        draft.PR.push(p);
        logDraft(draft, "A créé le projet " + p.n);
      });
      router.push(routeFor("projects"));
      return true;
    },
    [apply, logDraft, router, toast]
  );

  const addAdvance = useCallback(
    (data: NewAdvance): boolean => {
      if (!dbRef.current.PR[data.p] || !(data.amount > 0)) {
        toast("Montant invalide.", true);
        return false;
      }
      apply((draft) => {
        draft.ADVANCE_LOG.push({ p: data.p, amount: data.amount, date: data.date, ref: data.ref || "" });
        logDraft(draft, "Avance reçue : " + Math.round(data.amount).toLocaleString("fr-FR") + " DA");
      });
      router.push(routeFor("advances"));
      return true;
    },
    [apply, logDraft, router, toast]
  );

  const addSituation = useCallback(
    (data: NewSituation): boolean => {
      if (!dbRef.current.PR[data.p] || !(data.amount > 0) || data.progress < 0 || data.progress > 100) {
        toast("Données de situation invalides.", true);
        return false;
      }
      apply((draft) => {
        const maxNum = Math.max(
          0,
          ...draft.ATTACHMENTS.map((a) => Number(String(a.id).split("-").pop()) || 0)
        );
        const id = "SIT-" + String(maxNum + 1).padStart(2, "0");
        draft.ATTACHMENTS.push({
          id,
          p: data.p,
          amount: data.amount,
          progress: data.progress,
          label: data.label,
          status: "En attente de validation",
          invoiced: 0,
        });
        draft.PR[data.p].prog = Math.max(draft.PR[data.p].prog || 0, data.progress);
      });
      router.push(routeFor("situations"));
      return true;
    },
    [apply, router, toast]
  );

  const approveSituation = useCallback(
    (id: string) => {
      const a = dbRef.current.ATTACHMENTS.find((x) => x.id === id);
      if (!a || a.status === "Validée") {
        toast("Situation introuvable ou déjà validée.", true);
        return;
      }
      apply((draft) => {
        const item = draft.ATTACHMENTS.find((x) => x.id === id);
        if (!item) return;
        item.status = "Validée";
        logDraft(draft, "A validé la situation " + id);
        draft.NT.unshift({ r: ["prep", "val"], m: "La situation " + id + " est validée.", p: "situations" });
      });
      router.push(routeFor("situations"));
    },
    [apply, logDraft, router, toast]
  );

  const addCredit = useCallback(
    (data: NewCredit): boolean => {
      const i = dbRef.current.INV.find((x) => x.id === data.invoice);
      const reason = data.reason.trim();
      if (!i || !["Émise", "Partiellement payée", "Payée"].includes(i.st)) {
        toast("Sélectionnez une facture émise.", true);
        return false;
      }
      if (!(data.amount > 0) || !reason) {
        toast("Montant et motif obligatoires.", true);
        return false;
      }
      const max = Math.max(0, ttc(i) - (+i.rec || 0) - creditTotal(dbRef.current, i));
      if (data.amount > max) {
        toast("Montant d’avoir invalide.", true);
        return false;
      }
      apply((draft) => {
        draft.CREDITS.push({
          id: "AV-" + String(draft.CREDITS.length + 1).padStart(3, "0"),
          invoice: data.invoice,
          amount: data.amount,
          reason,
          date: data.date,
        });
      });
      router.push(routeFor("credits"));
      return true;
    },
    [apply, router, toast]
  );

  const addDocument = useCallback(
    (doc: DocItem) => {
      apply((draft) => {
        draft.DOCS.push(doc);
      });
    },
    [apply]
  );

  const addUser = useCallback(
    (data: NewUser): boolean => {
      const n = data.name.trim();
      const e = data.email.trim();
      if (!n || !/@/.test(e)) {
        toast("Nom et e-mail valides requis.", true);
        return false;
      }
      apply((draft) => {
        draft.USERS.push({ n, e, r: data.role, ph: data.phone, a: true });
        logDraft(draft, "A créé le compte " + e);
      });
      toast("Compte créé (invitation simulée).");
      router.push(routeFor("users"));
      return true;
    },
    [apply, logDraft, router, toast]
  );

  const toggleUser = useCallback(
    (index: number) => {
      if (!dbRef.current.USERS[index]) return;
      apply((draft) => {
        const u = draft.USERS[index];
        if (!u) return;
        u.a = !u.a;
        logDraft(draft, (u.a ? "A activé" : "A désactivé") + " le compte " + u.e);
      });
      toast("Compte mis à jour.");
      router.push(routeFor("users"));
    },
    [apply, logDraft, router, toast]
  );

  const markNotificationRead = useCallback(
    (index: number) => {
      const n = dbRef.current.NT[index];
      if (!n) return;
      apply((draft) => {
        if (draft.NT[index]) draft.NT[index].x = true;
      });
      if (n.p === "invoice") {
        const id = typeof n.a === "number" ? dbRef.current.INV[n.a]?.id : n.a;
        if (id) go("invoice", id);
      } else {
        go(n.p, typeof n.a === "string" || typeof n.a === "number" ? n.a : undefined);
      }
    },
    [apply, go]
  );

  const saveSettings = useCallback(
    (cfg: Cfg) => {
      apply((draft) => {
        draft.cfg = cfg;
      });
      toast("Paramètres enregistrés avec succès.");
    },
    [apply, toast]
  );

  const exportBackup = useCallback(() => {
    const data = { ...dbRef.current, W: null };
    const payload = JSON.stringify({ app: "Facturo BK FIRE", version: 5, data }, null, 2);
    const a = document.createElement("a");
    const url = URL.createObjectURL(new Blob([payload], { type: "application/json" }));
    a.href = url;
    a.download = "Facturo-BK-FIRE-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const importBackup = useCallback(
    (raw: unknown): boolean => {
      try {
        const d = raw as Partial<DemoState> | null;
        if (!d || !Array.isArray(d.CL) || !Array.isArray(d.PR) || !Array.isArray(d.INV)) {
          toast("Sauvegarde JSON invalide.", true);
          return false;
        }
        const base = createInitialState();
        const loaded: DemoState = {
          ...base,
          ...d,
          USERS: (d.USERS || base.USERS).map((u) => ({ ...u, a: Boolean(u.a) })),
          cfg: {
            ...base.cfg,
            ...(d.cfg || {}),
            company: { ...base.cfg.company, ...((d.cfg && d.cfg.company) || {}) },
          },
          W: null,
        };
        commit(loaded);
        return true;
      } catch {
        toast("Sauvegarde JSON invalide.", true);
        return false;
      }
    },
    [commit, toast]
  );

  const updateWState = useCallback((next: Wizard | null) => {
    wizRef.current = next;
    setW(next);
  }, []);

  const newInv = useCallback(() => {
    const w = createWizard(dbRef.current);
    w.recoveryManual = false;
    w.finalManual = false;
    w.finalRecoveryManual = false;
    updateWState(w);
    router.push(routeFor("new"));
  }, [router, updateWState]);

  const initWizard = useCallback(() => {
    if (wizRef.current) return;
    const w = createWizard(dbRef.current);
    w.recoveryManual = false;
    w.finalManual = false;
    w.finalRecoveryManual = false;
    updateWState(w);
  }, [updateWState]);

  const editInvoice = useCallback(
    (id: string) => {
      const i = dbRef.current.INV.find((x) => x.id === id);
      if (!i || !["Brouillon", "Rejetée"].includes(i.st) || userRef.current?.r !== "prep") {
        toast("Cette facture ne peut pas être modifiée.", true);
        return;
      }
      const w: Wizard = {
        step: 1,
        editId: id,
        cl: String(dbRef.current.PR[i.p].c),
        pr: String(i.p),
        ty: i.ty,
        tva: i.tva ?? dbRef.current.cfg.tva,
        taxExempt: Boolean(i.taxExempt),
        exemptionReason: i.exemptionReason || "",
        rec: +i.rec || 0,
        l: (i.lines || [{ d: "Facturation des travaux", q: 1, p: i.ht }]).map((x) => ({ ...x })),
        date: i.date || new Date().toISOString().slice(0, 10),
        dueDate: i.dueDate || "",
        situation: i.situation || "",
        recoveryManual: true,
        finalManual: true,
        finalRecoveryManual: true,
      };
      updateWState(w);
      router.push(routeFor("new"));
    },
    [router, toast, updateWState]
  );

  const patchWizard = useCallback(
    (patch: Partial<Wizard>) => {
      const cur = wizRef.current;
      if (!cur) return;
      const next = { ...cur, ...patch };
      updateWState(next);
    },
    [updateWState]
  );

  const cancelWizard = useCallback(() => {
    updateWState(null);
    router.push(routeFor("invoices"));
  }, [router, updateWState]);

  const submitWizard = useCallback(
    (submit: boolean) => {
      const currentW = wizRef.current;
      if (!currentW) return;
      const draft = clone(dbRef.current);
      const wiz = clone(currentW);
      const actor = userRef.current;
      const editing = Boolean(wiz.editId);
      const invoiceId = editing ? (wiz.editId as string) : nextInvoiceId(draft);
      const old = editing ? draft.INV.find((x) => x.id === invoiceId) : undefined;
      const wasRejected = Boolean(old && old.st === "Rejetée");
      const rejectedReason = old?.why || "";

      // Fixed recovery rule for progressive invoices.
      if (wiz.pr !== "" && wiz.ty === "Progressive") {
        const p = draft.PR[+wiz.pr];
        const available = advanceAvailable(draft, +wiz.pr, wiz.editId);
        const ht = wiz.l.reduce((v, x) => v + (+x.q || 0) * (+x.p || 0), 0);
        const mode = p?.advanceMode || "percentage";
        const expected = mode === "fixed" ? +(p?.advanceFixed || 0) : (ht * +(p?.advancePct || 0)) / 100;
        if (!wiz.recoveryManual) wiz.rec = Math.min(available, expected);
        if (+wiz.rec > available) {
          toast("La récupération dépasse l’avance disponible.", true);
          return;
        }
      }

      // Rejected invoice: keep a trace of the rejected version before editing.
      if (editing && old && old.st === "Rejetée") {
        old.versions = old.versions || [];
        old.versions.push({
          savedAt: new Date().toISOString(),
          savedBy: actor?.n || "Préparateur",
          reason: old.why || "",
        });
      }

      // Final balance invoice: default to the remaining contract amount.
      if (wiz.pr !== "" && wiz.ty === "Finale") {
        const p = draft.PR[+wiz.pr];
        const already = draft.INV.filter((i) => i.p === +wiz.pr && i.id !== wiz.editId && countsFinancially(i)).reduce(
          (v, i) => v + (+i.ht || 0),
          0
        );
        const remaining = Math.max(0, (+p.amt || 0) - already);
        if (wiz.finalManual !== true) {
          wiz.l = [{ d: "Solde final du contrat " + (p.contractRef || p.n), q: 1, p: remaining }];
        }
        wiz.rec = Math.min(
          advanceAvailable(draft, +wiz.pr, wiz.editId),
          wiz.finalRecoveryManual ? +wiz.rec : advanceAvailable(draft, +wiz.pr, wiz.editId)
        );
        if (remaining <= 0) {
          toast("Aucun solde contractuel restant à facturer.", true);
          return;
        }
        const linesTotal = wiz.l.reduce((v, x) => v + (+x.q || 0) * (+x.p || 0), 0);
        if (already + linesTotal > (+p.amt || 0) + 0.01) {
          toast("Le cumul facturé dépasserait la valeur du contrat.", true);
          return;
        }
        if (!wiz.recoveryManual) wiz.rec = advanceAvailable(draft, +wiz.pr, wiz.editId);
      }

      const t = wizardTotals(wiz);
      const project = draft.PR[+wiz.pr];
      if (!project) {
        toast("Projet/contrat introuvable.", true);
        return;
      }
      if (!(t.ht > 0)) {
        toast("Le montant HT doit être supérieur à zéro.", true);
        return;
      }
      if (!Number.isFinite(+wiz.tva) || +wiz.tva < 0 || +wiz.tva > 100) {
        toast("Le taux de TVA doit être compris entre 0 et 100.", true);
        return;
      }
      if (
        !wiz.l.length ||
        wiz.l.some(
          (x) => !String(x.d || "").trim() || !(+x.q > 0) || +x.p < 0 || !Number.isFinite(+x.p)
        )
      ) {
        toast("Chaque ligne doit avoir une désignation, une quantité positive et un prix valide.", true);
        return;
      }
      if (wiz.taxExempt && !String(wiz.exemptionReason || "").trim()) {
        toast("Le motif d’exonération est obligatoire.", true);
        return;
      }
      const available = advanceAvailable(draft, +wiz.pr, wiz.editId);
      if ((+wiz.rec || 0) < 0 || (+wiz.rec || 0) > available) {
        toast("La récupération dépasse l’avance disponible (" + Math.round(available).toLocaleString("fr-FR") + " DA).", true);
        return;
      }
      if (wiz.ty === "Progressive") {
        if (!wiz.situation) {
          toast("Associez une situation de travaux validée à la facture progressive.", true);
          return;
        }
        const sit = draft.ATTACHMENTS.find((x) => x.id === wiz.situation);
        if (!sit || sit.status !== "Validée") {
          toast("Sélectionnez une situation validée.", true);
          return;
        }
        const remaining = situationAvailable(draft, sit, wiz.editId);
        if (t.ht > remaining) {
          toast(
            "Le montant HT dépasse le reste non facturé de cette situation (" +
              Math.round(remaining).toLocaleString("fr-FR") +
              " DA).",
            true
          );
          return;
        }
      }
      if (wiz.dueDate && wiz.date && wiz.dueDate < wiz.date) {
        toast("La date d’échéance ne peut pas précéder la date de facture.", true);
        return;
      }

      const status = submit ? "En attente de validation" : "Brouillon";
      const previousVersions = old ? old.versions || [] : [];
      const data: Invoice = {
        id: invoiceId,
        p: +wiz.pr,
        ty: wiz.ty,
        ht: t.ht,
        tva: +wiz.tva || 0,
        taxExempt: Boolean(wiz.taxExempt),
        exemptionReason: wiz.taxExempt ? wiz.exemptionReason : "",
        rec: +wiz.rec || 0,
        paid: editing && old ? old.paid || 0 : 0,
        st: status,
        date: wiz.date || new Date().toISOString().slice(0, 10),
        dueDate: wiz.dueDate || "",
        situation: wiz.situation || "",
        lines: wiz.l.map((x) => ({ d: String(x.d).trim(), q: +x.q, p: +x.p })),
        versions: previousVersions,
      };

      if (editing && old) {
        old.versions = old.versions || [];
        old.versions.push({
          savedAt: new Date().toISOString(),
          savedBy: actor?.n || "Utilisateur",
          statusBefore: old.st,
          snapshot: clone(old),
        });
        Object.assign(old, data);
        logDraft(draft, (submit ? "A corrigé et resoumis " : "A enregistré une nouvelle version de ") + invoiceId);
      } else {
        draft.INV.push(data);
        logDraft(draft, submit ? "A soumis " + invoiceId + " pour validation" : "A créé le brouillon " + invoiceId);
      }
      if (submit) {
        draft.NT.unshift({ r: ["val"], m: invoiceId + " attend votre validation.", p: "invoice", a: invoiceId });
      }

      if (editing && wasRejected) {
        const updated = draft.INV.find((x) => x.id === invoiceId);
        if (updated) {
          updated.versions = updated.versions || [];
          const versionNo = updated.versions.length + 1;
          updated.versions.push({
            kind: "resubmission",
            version: "V" + versionNo,
            date: new Date().toISOString(),
            user: actor?.n || "Préparateur",
            total: net(draft, updated),
            status: submit ? "Soumise pour validation" : "Brouillon corrigé",
            reason: rejectedReason,
          });
          updated.decisions = updated.decisions || [];
          updated.decisions.push({
            version: "V" + versionNo,
            date: new Date().toISOString(),
            user: actor?.n || "Préparateur",
            action: submit ? "Nouvelle soumission" : "Correction enregistrée",
            reason: rejectedReason,
            total: net(draft, updated),
          });
        }
      }

      commit(draft);
      toast(submit ? "Facture soumise pour validation." : "Brouillon enregistré.");
      updateWState(null);
      router.push(routeFor("invoice", invoiceId));
    },
    [commit, logDraft, router, toast, updateWState]
  );

  const value = useMemo<DemoContextValue>(
    () => ({
      hydrated,
      db,
      user,
      W,
      theme,
      toasts,
      RF,
      setRF,
      toast,
      go,
      login,
      logout,
      switchRole,
      toggleTheme,
      setTheme,
      setSt,
      decide,
      pay,
      markReminder,
      addClient,
      addProject,
      addAdvance,
      addSituation,
      approveSituation,
      addCredit,
      addDocument,
      addUser,
      toggleUser,
      markNotificationRead,
      saveSettings,
      exportBackup,
      importBackup,
      newInv,
      initWizard,
      editInvoice,
      patchWizard,
      cancelWizard,
      submitWizard,
    }),
    [
      hydrated,
      db,
      user,
      W,
      theme,
      toasts,
      RF,
      toast,
      go,
      login,
      logout,
      switchRole,
      toggleTheme,
      setTheme,
      setSt,
      decide,
      pay,
      markReminder,
      addClient,
      addProject,
      addAdvance,
      addSituation,
      approveSituation,
      addCredit,
      addDocument,
      addUser,
      toggleUser,
      markNotificationRead,
      saveSettings,
      exportBackup,
      importBackup,
      newInv,
      initWizard,
      editInvoice,
      patchWizard,
      cancelWizard,
      submitWizard,
    ]
  );

  return (
    <DemoContext.Provider value={value}>
      {children}
      <div id="tt">
        {toasts.map((t) => (
          <div key={t.id} className={"toast" + (t.error ? " e" : "")}>
            {t.msg}
          </div>
        ))}
      </div>
    </DemoContext.Provider>
  );
}

export function useDemo(): DemoContextValue {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}
