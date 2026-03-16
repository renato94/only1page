import mammoth from "mammoth";

import { buildPageTextAndOffsets } from "@/lib/ingest/pageText";

function splitParagraphs(raw: string): string[] {
  return raw
    .split(/\r?\n+/g)
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function extractDocxPages(bytes: Uint8Array) {
  const { value } = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
  const lines = splitParagraphs(value ?? "");
  return [buildPageTextAndOffsets({ page: 1, rawTexts: lines, spanIdPrefix: "p1_" })];
}

