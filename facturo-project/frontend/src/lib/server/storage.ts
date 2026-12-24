import "server-only";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

const ROOT = path.join(process.cwd(), "storage", "documents");

export async function ensureStorageDir() {
  await fs.mkdir(ROOT, { recursive: true });
  return ROOT;
}

export function safeStorageName(originalName: string) {
  const ext = path.extname(originalName || "").slice(0, 20).replace(/[^a-zA-Z0-9.]/g, "");
  return `${Date.now()}-${crypto.randomUUID()}${ext || ""}`;
}

export function storagePathToAbs(storagePath: string) {
  // storagePath is stored as relative filename under storage/documents.
  // Defense-in-depth: strip any path segments and enforce containment under ROOT.
  const base = path.basename(path.normalize(storagePath));
  if (!base || base === "." || base === "..") throw new Error("Invalid storage path");
  const full = path.resolve(ROOT, base);
  const root = path.resolve(ROOT) + path.sep;
  if (!full.startsWith(root)) throw new Error("Invalid storage path");
  return full;
}

export async function saveFile(storageName: string, bytes: Buffer) {
  await ensureStorageDir();
  const full = path.join(ROOT, storageName);
  await fs.writeFile(full, bytes);
  return storageName;
}

export async function readStoredFile(storagePath: string) {
  const full = storagePathToAbs(storagePath);
  return fs.readFile(full);
}
