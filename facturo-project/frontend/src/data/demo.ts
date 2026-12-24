export type Role = "resp" | "prep" | "val" | "chan" | "adm";

export type User = {
  n: string;
  e: string;
  r: Role;
  ph: string;
  a: boolean;
};

export type ClientMeta = {
  address?: string;
  contact?: string;
  email?: string;
  phone?: string;
  legal?: { nif?: string; nis?: string; rc?: string; ai?: string };
};

export type Project = {
  n: string;
  c: number;
  t: string;
  loc: string;
  amt: number;
  adv: number;
  prog: number;
  st: string;
  ch: string;
  d: string;
  contractRef?: string;
  contractDate?: string;
  paymentTerms?: string;
  milestones?: string;
  advancePct?: number;
  advanceMode?: string;
  advanceFixed?: number;
  retentionEnabled?: boolean;
  retentionPct?: number;
  stampEnabled?: boolean;
};

export type InvoiceStatus =
  | "Brouillon"
  | "En attente de validation"
  | "Validée"
  | "Rejetée"
  | "Émise"
  | "Partiellement payée"
  | "Payée";

export type InvoiceLine = { d: string; q: number; p: number; unit?: string };

export type InvoiceVersion = {
  savedAt?: string;
  savedBy?: string;
  statusBefore?: string;
  snapshot?: unknown;
  kind?: string;
  version?: string;
  date?: string;
  user?: string;
  total?: number;
  status?: string;
  reason?: string;
};

export type InvoiceDecision = {
  version?: string;
  date?: string;
  user?: string;
  action?: string;
  reason?: string;
  total?: number;
};

export type InvoiceRejection = {
  version?: string;
  reason: string;
  date?: string;
  by?: string;
};

export type InvoiceReminder = {
  date: string;
  by: string;
  channel: string;
  note?: string;
};

export type Invoice = {
  id: string;
  p: number;
  ty: "Progressive" | "Standard" | "Finale";
  ht: number;
  tva: number;
  rec: number;
  paid: number;
  pay?: number;
  st: InvoiceStatus;
  date: string;
  dueDate?: string;
  why?: string;
  taxExempt?: boolean;
  exemptionReason?: string;
  situation?: string;
  submittedAt?: string;
  lines?: InvoiceLine[];
  versions?: InvoiceVersion[];
  rejectionHistory?: InvoiceRejection[];
  decisions?: InvoiceDecision[];
  reminders?: InvoiceReminder[];
  stampDuty?: number;
  withholding?: number;
};

export type Attachment = {
  id: string;
  p: number;
  label: string;
  amount: number;
  progress: number;
  status: "Brouillon" | "En attente de validation" | "Validée" | "Rejetée";
  invoiced?: number;
};

export type Credit = {
  id: string;
  invoice: string;
  amount: number;
  reason: string;
  date: string;
};

export type Payment = {
  invoice: string;
  project: number;
  date: string;
  amount: number;
  mode: string;
};

export type DocItem = {
  name: string;
  size: string | number;
  date: string;
  clientIndex?: number | null;
  projectIndex?: number | null;
  project?: string;
  category?: string;
  versionNote?: string;
  data?: string;
};

export type AdvanceLog = {
  p: number;
  amount: number;
  date: string;
  ref?: string;
};

export type Notification = {
  key?: string;
  r: Role[];
  m: string;
  p: string;
  a?: string | number;
  x?: boolean;
};

export type LogItem = { t: string; u: string; a: string };

export type Cfg = {
  tva: number;
  pct: number;
  company: {
    name: string;
    address: string;
    phone: string;
    email: string;
    nif: string;
    nis: string;
    rc: string;
    ai: string;
    rib: string;
    logo: string;
  };
  prefix: string;
  year: number;
  sequence: number;
  paymentTerms: string;
  reminderBefore: number;
  reminderAfter: number;
  notificationChannels: string[];
};

export type Wizard = {
  step: number;
  editId?: string;
  cl: string;
  pr: string;
  ty: "Progressive" | "Standard" | "Finale";
  tva: number;
  taxExempt: boolean;
  exemptionReason: string;
  rec: number;
  recoveryManual?: boolean;
  finalManual?: boolean;
  finalRecoveryManual?: boolean;
  l: { d: string; q: number; p: number }[];
  date: string;
  dueDate: string;
  situation: string;
};

export type DemoState = {
  CL: string[];
  CI: string[];
  CLIENT_META: ClientMeta[];
  PR: Project[];
  INV: Invoice[];
  USERS: User[];
  LOG: LogItem[];
  NT: Notification[];
  ATTACHMENTS: Attachment[];
  CREDITS: Credit[];
  DOCS: DocItem[];
  ADVANCE_LOG: AdvanceLog[];
  PAYMENTS: Payment[];
  cfg: Cfg;
  W: Wizard | null;
};

export const RN: Record<Role, string> = {
  resp: "Responsable BK FIRE",
  prep: "Préparateur de factures",
  val: "Responsable valideur",
  chan: "Responsable de chantier",
  adm: "Administrateur applicatif",
};

export const SC: Record<string, number> = {
  Brouillon: 0,
  "En attente de validation": 1,
  Validée: 2,
  Rejetée: 3,
  Émise: 2,
  "Partiellement payée": 1,
  Payée: 4,
  "En cours": 2,
  Terminé: 4,
  "Enregistrée": 2,
  "Suspendu": 1,
};

export const ST: InvoiceStatus[] = [
  "Brouillon",
  "En attente de validation",
  "Validée",
  "Rejetée",
  "Émise",
  "Partiellement payée",
  "Payée",
];

export const IH = ["N°", "Projet", "Date", "Net à payer", "Statut"];

export function fmt(n: number): string {
  return Math.round(n).toLocaleString("fr-FR") + " DA";
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function ttc(i: Invoice): number {
  return i.ht * (1 + (i.taxExempt ? 0 : i.tva || 0) / 100);
}

export function creditTotal(s: DemoState, i: Invoice): number {
  return s.CREDITS.filter((c) => c.invoice === i.id).reduce((a, c) => a + c.amount, 0);
}

export function net(s: DemoState, i: Invoice): number {
  return Math.max(0, ttc(i) - (+i.rec || 0) - creditTotal(s, i));
}

export function due(s: DemoState, i: Invoice): number {
  return Math.max(0, net(s, i) - (+i.paid || 0));
}

export const ACTIVE_INVOICE_STATES: InvoiceStatus[] = [
  "En attente de validation",
  "Validée",
  "Émise",
  "Partiellement payée",
  "Payée",
];

export function countsFinancially(i: Invoice): boolean {
  return ACTIVE_INVOICE_STATES.includes(i.st);
}

export function advanceReceived(s: DemoState, p: number): number {
  return (
    (+s.PR[p]?.adv || 0) +
    s.ADVANCE_LOG.filter((a) => a.p === p).reduce((v, a) => v + (+a.amount || 0), 0)
  );
}

export function advanceRecovered(s: DemoState, p: number, excludeId?: string): number {
  return s.INV.filter((i) => i.p === p && i.id !== excludeId && countsFinancially(i)).reduce(
    (v, i) => v + (+i.rec || 0),
    0
  );
}

export function advanceAvailable(s: DemoState, p: number, excludeId?: string): number {
  return Math.max(0, advanceReceived(s, p) - advanceRecovered(s, p, excludeId));
}

export function situationInvoiced(s: DemoState, id: string, excludeId?: string): number {
  return s.INV.filter((i) => i.situation === id && i.id !== excludeId && countsFinancially(i)).reduce(
    (v, i) => v + (+i.ht || 0),
    0
  );
}

export function situationAvailable(s: DemoState, a: Attachment, excludeId?: string): number {
  return Math.max(0, (+a.amount || 0) - situationInvoiced(s, a.id, excludeId));
}

export function invoiceDateISO(v?: string): string {
  if (!v) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  const m = String(v).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : "";
}

export function daysOverdue(i: Invoice): number {
  if (!i.dueDate) return 0;
  const iso = invoiceDateISO(i.dueDate) || i.dueDate;
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return 0;
  return Math.max(0, Math.floor((new Date().setHours(0, 0, 0, 0) - d.getTime()) / 86400000));
}

export type ReportFilters = { client: string; project: string; from: string; to: string; q: string };

export function reportMatches(s: DemoState, i: Invoice, rf: ReportFilters): boolean {
  const project = s.PR[i.p];
  const client = String(project?.c ?? "");
  if (rf.client !== "" && client !== rf.client) return false;
  if (rf.project !== "" && String(i.p) !== rf.project) return false;
  if (rf.q && !`${i.id} ${project?.n || ""} ${s.CL[project?.c] || ""}`.toLowerCase().includes(rf.q.toLowerCase()))
    return false;
  const d = invoiceDateISO(i.date);
  if ((rf.from || rf.to) && !d) return false;
  if (rf.from && d && d < rf.from) return false;
  if (rf.to && d && d > rf.to) return false;
  return true;
}

export function agingRows(s: DemoState, list: Invoice[] = s.INV) {
  const buckets = [
    { label: "Non échus / échéance non renseignée", amount: 0 },
    { label: "1 à 30 jours", amount: 0 },
    { label: "31 à 60 jours", amount: 0 },
    { label: "61 à 90 jours", amount: 0 },
    { label: "Plus de 90 jours", amount: 0 },
  ];
  list
    .filter((i) => countsFinancially(i) && due(s, i) > 0)
    .forEach((i) => {
      const d = daysOverdue(i);
      const k = !i.dueDate || d === 0 ? 0 : d <= 30 ? 1 : d <= 60 ? 2 : d <= 90 ? 3 : 4;
      buckets[k].amount += due(s, i);
    });
  return buckets;
}

export function nextInvoiceId(s: DemoState): string {
  const nums = s.INV.map((i) => Number((i.id || "").split("-").pop())).filter(Number.isFinite);
  return "FAC-" + new Date().getFullYear() + "-" + String(Math.max(0, ...nums) + 1).padStart(3, "0");
}

export function mine(s: DemoState, p: Project, user: User): boolean {
  return user.r !== "chan" || p.ch.startsWith(user.n.split(" ")[0]);
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((x) => x[0])
    .join("");
}

export function escapeHtml(v: unknown): string {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}

export function createWizard(s: DemoState): Wizard {
  return {
    step: 1,
    cl: "",
    pr: "",
    ty: "Progressive",
    tva: s.cfg.tva,
    taxExempt: false,
    exemptionReason: "",
    rec: 0,
    recoveryManual: false,
    finalManual: false,
    finalRecoveryManual: false,
    l: [
      { d: "Fourniture et pose réseau sprinklers", q: 1, p: 1500000 },
      { d: "Main d’œuvre installation", q: 10, p: 80000 },
    ],
    date: todayISO(),
    dueDate: "",
    situation: "",
  };
}

export function wizardTotals(w: Wizard) {
  const ht = w.l.reduce((sum, x) => sum + (+x.q || 0) * (+x.p || 0), 0);
  const rate = w.taxExempt ? 0 : Math.max(0, Math.min(100, +w.tva || 0));
  const tax = (ht * rate) / 100;
  const ttcVal = ht + tax;
  return { ht, tax, ttc: ttcVal, net: Math.max(0, ttcVal - (+w.rec || 0)), rate };
}

export function createInitialState(): DemoState {
  const companyDefaults = {
    name: "BK FIRE",
    address: "",
    phone: "",
    email: "",
    nif: "",
    nis: "",
    rc: "",
    ai: "",
    rib: "",
    logo: "",
  };
  return {
    CL: ["SARL Tassili Logistique", "EPE Hôtel Les Dunes", "Clinique Ibn Sina Oran", "Groupe Numidia Industrie"],
    CI: ["Oran", "Alger", "Oran", "Sétif"],
    CLIENT_META: [{}, {}, {}, {}],
    PR: [
      { n: "Sprinklers — Entrepôt Es Sénia", c: 0, t: "Installation", loc: "Oran", amt: 18500000, adv: 3700000, prog: 65, st: "En cours", ch: "Yacine M.", d: "01/03/2026 → 30/11/2026" },
      { n: "Détection incendie — Hôtel Les Dunes", c: 1, t: "Mixte", loc: "Alger", amt: 12400000, adv: 2480000, prog: 40, st: "En cours", ch: "Yacine M.", d: "15/04/2026 → 15/12/2026" },
      { n: "Extincteurs et RIA — Clinique", c: 2, t: "Fabrication", loc: "Oran", amt: 6200000, adv: 1240000, prog: 100, st: "Terminé", ch: "Samir K.", d: "01/01/2026 → 30/09/2026" },
      { n: "Réseau incendie — Usine Sétif", c: 3, t: "Installation", loc: "Sétif", amt: 27800000, adv: 5560000, prog: 20, st: "En cours", ch: "Samir K.", d: "01/09/2026 → 30/06/2027" },
    ],
    INV: [
      { id: "FAC-2026-009", p: 0, ty: "Progressive", ht: 4200000, tva: 19, rec: 840000, paid: 3000000, st: "Partiellement payée", date: "12/09/2026", pay: 3000000 },
      { id: "FAC-2026-010", p: 2, ty: "Finale", ht: 2100000, tva: 19, rec: 420000, paid: 2079000, st: "Payée", date: "30/09/2026" },
      { id: "FAC-2026-011", p: 1, ty: "Progressive", ht: 3100000, tva: 19, rec: 620000, paid: 0, st: "Émise", date: "20/10/2026" },
      { id: "FAC-2026-012", p: 3, ty: "Progressive", ht: 2800000, tva: 19, rec: 560000, paid: 0, st: "En attente de validation", date: "05/11/2026" },
      { id: "FAC-2026-013", p: 0, ty: "Progressive", ht: 3600000, tva: 19, rec: 720000, paid: 0, st: "Rejetée", date: "12/11/2026", why: "Quantités de la situation n°4 non conformes au contrat." },
      { id: "FAC-2026-014", p: 1, ty: "Progressive", ht: 1900000, tva: 19, rec: 380000, paid: 0, st: "Brouillon", date: "25/11/2026" },
    ],
    USERS: [
      { n: "Karim Benali", e: "direction@bkfire.dz", r: "resp", ph: "0550 12 34 56", a: true },
      { n: "Amina Haddad", e: "facturation@bkfire.dz", r: "prep", ph: "0551 22 33 44", a: true },
      { n: "Mourad Cherif", e: "validation@bkfire.dz", r: "val", ph: "0552 33 44 55", a: true },
      { n: "Yacine Meziane", e: "chantier@bkfire.dz", r: "chan", ph: "0553 44 55 66", a: true },
      { n: "Nadia Slimani", e: "admin@bkfire.dz", r: "adm", ph: "0554 55 66 77", a: true },
      { n: "Samir Khelifi", e: "s.khelifi@bkfire.dz", r: "chan", ph: "0555 66 77 88", a: false },
    ],
    LOG: [
      { t: "Aujourd’hui 09:12", u: "Amina Haddad", a: "A créé le brouillon FAC-2026-014" },
      { t: "Hier 16:40", u: "Mourad Cherif", a: "A rejeté FAC-2026-013 (motif enregistré)" },
      { t: "Hier 11:05", u: "Nadia Slimani", a: "A désactivé le compte s.khelifi@bkfire.dz" },
    ],
    NT: [
      { r: ["prep"], m: "FAC-2026-013 rejetée : correction demandée.", p: "invoice", a: 4 },
      { r: ["val"], m: "FAC-2026-012 attend votre validation.", p: "invoice", a: 3 },
      { r: ["resp"], m: "Impayé : FAC-2026-009 partiellement payée.", p: "invoice", a: 0 },
      { r: ["chan"], m: "Nouvelle situation SIT-01 disponible (Usine Sétif).", p: "situations" },
      { r: ["adm"], m: "Compte s.khelifi@bkfire.dz désactivé.", p: "users" },
    ],
    ATTACHMENTS: [
      { id: "SIT-04", p: 0, label: "Situation n°4 — Octobre 2026", amount: 3000000, progress: 65, status: "Validée", invoiced: 0 },
      { id: "SIT-02", p: 1, label: "Situation n°2 — Octobre 2026", amount: 1900000, progress: 40, status: "Validée", invoiced: 0 },
      { id: "SIT-01", p: 3, label: "Situation n°1 — Novembre 2026", amount: 1200000, progress: 20, status: "Brouillon", invoiced: 0 },
    ],
    CREDITS: [],
    DOCS: [],
    ADVANCE_LOG: [],
    PAYMENTS: [],
    cfg: {
      tva: 19,
      pct: 20,
      company: { ...companyDefaults },
      prefix: "FAC",
      year: new Date().getFullYear(),
      sequence: 1,
      paymentTerms: "Selon les conditions contractuelles",
      reminderBefore: 7,
      reminderAfter: 1,
      notificationChannels: ["inApp"],
    },
    W: null,
  };
}
