import { z } from "zod";
import { emptyToNull } from "./validators";

export const advanceSchema = z.object({
  projectId: z.string().min(1),
  amount: z.coerce.number().positive("Le montant doit être supérieur à 0."),
  date: z.string().min(1, "Date obligatoire."),
  reference: z.preprocess(emptyToNull, z.string().trim().max(120).nullable().optional()),
  note: z.preprocess(emptyToNull, z.string().trim().max(1000).nullable().optional()),
});

export const recoverySchema = z.object({
  invoiceId: z.string().min(1),
  amount: z.coerce.number().positive("Le montant récupéré doit être supérieur à 0."),
});

export const invoiceLineSchema = z.object({
  designation: z.string().trim().min(1, "Désignation obligatoire."),
  unit: z.preprocess(emptyToNull, z.string().trim().max(50).nullable().optional()),
  quantity: z.coerce.number().positive("Quantité invalide."),
  unitPrice: z.coerce.number().min(0, "Prix unitaire invalide."),
});

export const invoiceDraftSchema = z.object({
  type: z.enum(["PROGRESS", "FINAL"]).default("PROGRESS"),
  clientId: z.string().min(1),
  projectId: z.string().min(1),
  workStatementId: z.preprocess(emptyToNull, z.string().nullable().optional()),
  issueDate: z.preprocess(emptyToNull, z.string().nullable().optional()),
  dueDate: z.preprocess(emptyToNull, z.string().nullable().optional()),
  object: z.preprocess(emptyToNull, z.string().trim().max(255).nullable().optional()),
  notes: z.preprocess(emptyToNull, z.string().trim().max(2000).nullable().optional()),
  tvaRate: z.preprocess((v)=> (v === "" || v === undefined ? null : v), z.coerce.number().min(0).max(100).nullable().optional()),
  discountRate: z.preprocess((v)=> (v === "" || v === undefined ? null : v), z.coerce.number().min(0).max(100).nullable().optional()),
  stampAmount: z.preprocess((v)=> (v === "" || v === undefined ? null : v), z.coerce.number().min(0).nullable().optional()),
  retentionRate: z.preprocess((v)=> (v === "" || v === undefined ? null : v), z.coerce.number().min(0).max(100).nullable().optional()),
  advanceRecoveryAmount: z.preprocess((v)=> (v === "" || v === undefined ? null : v), z.coerce.number().min(0).nullable().optional()),
  advanceRecoveryMode: z.preprocess(emptyToNull, z.string().trim().max(50).nullable().optional()),
  lines: z.array(invoiceLineSchema).min(1, "Au moins une ligne est requise."),
});

export const paymentSchema = z.object({
  invoiceId: z.string().min(1),
  amount: z.coerce.number().positive("Le montant doit être supérieur à 0."),
  paidAt: z.string().min(1, "Date obligatoire."),
  method: z.enum(["BANK_TRANSFER","CHECK","CASH","OTHER"]).default("BANK_TRANSFER"),
  reference: z.preprocess(emptyToNull, z.string().trim().max(120).nullable().optional()),
  note: z.preprocess(emptyToNull, z.string().trim().max(1000).nullable().optional()),
});

export const creditNoteSchema = z.object({
  invoiceId: z.string().min(1),
  amount: z.coerce.number().positive("Le montant doit être supérieur à 0."),
  reason: z.preprocess(emptyToNull, z.string().trim().max(1000).nullable().optional()),
  issueDate: z.preprocess(emptyToNull, z.string().nullable().optional()),
});
