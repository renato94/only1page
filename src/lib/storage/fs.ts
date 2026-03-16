import { promises as fs } from "node:fs";
import path from "node:path";

import type { IngestedDoc, OnePageDoc } from "@/types/only1page";

const DATA_DIR = path.join(process.cwd(), "data");
const DOCS_DIR = path.join(DATA_DIR, "docs");
const ONEPAGES_DIR = path.join(DATA_DIR, "onepages");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const EXPORTS_DIR = path.join(DATA_DIR, "exports");

async function ensureDirs() {
  await fs.mkdir(DOCS_DIR, { recursive: true });
  await fs.mkdir(ONEPAGES_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.mkdir(EXPORTS_DIR, { recursive: true });
}

function sanitizeExtension(ext: string): string {
  const cleaned = ext.replace(/^\./, "").toLowerCase();
  // Keep conservative (so we never write weird filenames).
  if (!/^[a-z0-9]{1,8}$/.test(cleaned)) return "bin";
  return cleaned;
}

export async function saveUploadFile(docId: string, ext: string, bytes: Uint8Array) {
  await ensureDirs();
  const safeExt = sanitizeExtension(ext);
  const outPath = path.join(UPLOADS_DIR, `${docId}.${safeExt}`);
  await fs.writeFile(outPath, bytes);
  return outPath;
}

export async function saveIngestedDoc(doc: IngestedDoc) {
  await ensureDirs();
  const outPath = path.join(DOCS_DIR, `${doc.doc_id}.json`);
  await fs.writeFile(outPath, JSON.stringify(doc, null, 2), "utf8");
  return outPath;
}

export async function getIngestedDoc(docId: string): Promise<IngestedDoc | null> {
  await ensureDirs();
  const p = path.join(DOCS_DIR, `${docId}.json`);
  try {
    const raw = await fs.readFile(p, "utf8");
    return JSON.parse(raw) as IngestedDoc;
  } catch {
    return null;
  }
}

export async function saveOnePage(onepage: OnePageDoc) {
  await ensureDirs();
  const outPath = path.join(ONEPAGES_DIR, `${onepage.doc_id}.json`);
  await fs.writeFile(outPath, JSON.stringify(onepage, null, 2), "utf8");
  return outPath;
}

export async function getOnePage(docId: string): Promise<OnePageDoc | null> {
  await ensureDirs();
  const p = path.join(ONEPAGES_DIR, `${docId}.json`);
  try {
    const raw = await fs.readFile(p, "utf8");
    return JSON.parse(raw) as OnePageDoc;
  } catch {
    return null;
  }
}

export async function saveExportPdf(docId: string, bytes: Uint8Array) {
  await ensureDirs();
  const outPath = path.join(EXPORTS_DIR, `${docId}.pdf`);
  await fs.writeFile(outPath, bytes);
  return outPath;
}

export async function getExportPdf(docId: string): Promise<Uint8Array | null> {
  await ensureDirs();
  const p = path.join(EXPORTS_DIR, `${docId}.pdf`);
  try {
    const raw = await fs.readFile(p);
    return new Uint8Array(raw);
  } catch {
    return null;
  }
}

