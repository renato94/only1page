import type { Span } from "@/types/only1page";
import PDFParser from "pdf2json";

import { buildPageTextAndOffsets, normalizeSpanText } from "@/lib/ingest/pageText";

type PdfRun = { T?: string };
type PdfText = { x?: number; y?: number; R?: PdfRun[] };
type PdfPage = { Texts?: PdfText[] };
type PdfData = { Pages?: PdfPage[]; formImage?: { Pages?: PdfPage[] } };

function removeRepeatedHeadersFooters(pages: Array<{ page: number; texts: string[] }>) {
  const headerCounts = new Map<string, number>();
  const footerCounts = new Map<string, number>();

  for (const p of pages) {
    const header = p.texts.slice(0, 3).map((t) => normalizeSpanText(t).toLowerCase());
    const footer = p.texts.slice(-3).map((t) => normalizeSpanText(t).toLowerCase());
    for (const t of header) if (t) headerCounts.set(t, (headerCounts.get(t) ?? 0) + 1);
    for (const t of footer) if (t) footerCounts.set(t, (footerCounts.get(t) ?? 0) + 1);
  }

  const threshold = Math.max(2, Math.ceil(pages.length * 0.6));
  const headerBan = new Set(
    [...headerCounts.entries()].filter(([, c]) => c >= threshold).map(([t]) => t),
  );
  const footerBan = new Set(
    [...footerCounts.entries()].filter(([, c]) => c >= threshold).map(([t]) => t),
  );

  return pages.map((p) => {
    const normalized = p.texts.map((t) => normalizeSpanText(t));
    const out: string[] = [];
    for (let i = 0; i < normalized.length; i++) {
      const tLower = normalized[i]?.toLowerCase();
      const inHeaderZone = i < 5;
      const inFooterZone = i >= normalized.length - 5;
      const drop =
        (inHeaderZone && tLower && headerBan.has(tLower)) ||
        (inFooterZone && tLower && footerBan.has(tLower));
      if (!drop) out.push(normalized[i]);
    }
    return { page: p.page, texts: out };
  });
}

export async function extractPdfPages(bytes: Uint8Array): Promise<
  Array<{
    page: number;
    normalized_text: string;
    spans: Span[];
  }>
> {
  const parser = new PDFParser(undefined, true);
  const rawPages: Array<{ page: number; texts: string[] }> = [];

  const pdfData = (await new Promise<unknown>((resolve, reject) => {
    parser.on("pdfParser_dataReady", resolve);
    parser.on("pdfParser_dataError", (err: unknown) => {
      const e = err as { parserError?: unknown } | null;
      reject(e?.parserError ?? err);
    });
    parser.parseBuffer(Buffer.from(bytes));
  })) as PdfData;

  const pages: PdfPage[] = pdfData?.Pages ?? pdfData?.formImage?.Pages ?? [];

  for (let i = 0; i < pages.length; i++) {
    const p = pages[i] ?? {};
    const texts: PdfText[] = p.Texts ?? [];
    const sorted = texts
      .slice()
      .sort((a, b) => (a.y ?? 0) - (b.y ?? 0) || (a.x ?? 0) - (b.x ?? 0));

    const lines: string[] = [];
    for (const t of sorted) {
      const runs: PdfRun[] = t.R ?? [];
      const decoded = runs
        .map((r) => {
          const raw = String(r?.T ?? "");
          // pdf2json stores text URL-encoded.
          try {
            return decodeURIComponent(raw);
          } catch {
            return raw;
          }
        })
        .join("");
      if (decoded) lines.push(decoded);
    }

    rawPages.push({ page: i + 1, texts: lines });
  }

  const cleaned = removeRepeatedHeadersFooters(rawPages);
  return cleaned.map((p) =>
    buildPageTextAndOffsets({ page: p.page, rawTexts: p.texts, spanIdPrefix: `p${p.page}_` }),
  );
}

