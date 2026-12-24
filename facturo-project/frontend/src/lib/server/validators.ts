import { z } from "zod";

export const emptyToNull = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : v);

export const clientSchema = z.object({
  name: z.string().trim().min(2, "La raison sociale est obligatoire."),
  city: z.preprocess(emptyToNull, z.string().trim().max(120).nullable().optional()),
  address: z.preprocess(emptyToNull, z.string().trim().max(255).nullable().optional()),
  contact: z.preprocess(emptyToNull, z.string().trim().max(120).nullable().optional()),
  email: z.preprocess(emptyToNull, z.string().email("Email invalide.").nullable().optional()),
  phone: z.preprocess(emptyToNull, z.string().trim().max(50).nullable().optional()),
  nif: z.preprocess(emptyToNull, z.string().trim().max(50).nullable().optional()),
  nis: z.preprocess(emptyToNull, z.string().trim().max(50).nullable().optional()),
  rc: z.preprocess(emptyToNull, z.string().trim().max(50).nullable().optional()),
  ai: z.preprocess(emptyToNull, z.string().trim().max(50).nullable().optional()),
  notes: z.preprocess(emptyToNull, z.string().trim().max(2000).nullable().optional()),
});

export const projectSchema = z.object({
  clientId: z.string().min(1, "Client obligatoire."),
  name: z.string().trim().min(2, "Nom du projet obligatoire."),
  reference: z.preprocess(emptyToNull, z.string().trim().max(120).nullable().optional()),
  location: z.preprocess(emptyToNull, z.string().trim().max(120).nullable().optional()),
  contractType: z.preprocess(emptyToNull, z.string().trim().max(80).nullable().optional()),
  contractRef: z.preprocess(emptyToNull, z.string().trim().max(120).nullable().optional()),
  contractDate: z.preprocess(emptyToNull, z.string().nullable().optional()),
  orderNumber: z.preprocess(emptyToNull, z.string().trim().max(120).nullable().optional()),
  amountHt: z.coerce.number().positive("Le montant du contrat doit être supérieur à 0."),
  startDate: z.preprocess(emptyToNull, z.string().nullable().optional()),
  endDate: z.preprocess(emptyToNull, z.string().nullable().optional()),
  delay: z.preprocess(emptyToNull, z.string().trim().max(120).nullable().optional()),
  status: z.enum(["active", "suspended", "closed"]).optional(),
  progressPct: z.coerce.number().min(0).max(100).optional(),
  paymentTerms: z.preprocess(emptyToNull, z.string().trim().max(255).nullable().optional()),
  milestones: z.preprocess(emptyToNull, z.string().trim().max(2000).nullable().optional()),
  advancePct: z.preprocess((v) => (v === "" || v === undefined ? null : v), z.coerce.number().min(0).max(100).nullable().optional()),
  advanceMode: z.preprocess(emptyToNull, z.string().trim().max(40).nullable().optional()),
  advanceFixed: z.preprocess((v) => (v === "" || v === undefined ? null : v), z.coerce.number().min(0).nullable().optional()),
  retentionEnabled: z.coerce.boolean().optional(),
  retentionPct: z.preprocess((v) => (v === "" || v === undefined ? null : v), z.coerce.number().min(0).max(100).nullable().optional()),
  stampEnabled: z.coerce.boolean().optional(),
  notes: z.preprocess(emptyToNull, z.string().trim().max(2000).nullable().optional()),
});

export const workStatementSchema = z.object({
  projectId: z.string().min(1),
  label: z.string().trim().min(2, "Libellé obligatoire."),
  periodStart: z.preprocess(emptyToNull, z.string().nullable().optional()),
  periodEnd: z.preprocess(emptyToNull, z.string().nullable().optional()),
  progressPct: z.preprocess((v) => (v === "" || v === undefined ? null : v), z.coerce.number().min(0).max(100).nullable().optional()),
  amountHt: z.preprocess((v) => (v === "" || v === undefined ? null : v), z.coerce.number().min(0).nullable().optional()),
  notes: z.preprocess(emptyToNull, z.string().trim().max(2000).nullable().optional()),
});
