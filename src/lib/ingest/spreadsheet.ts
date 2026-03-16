import * as XLSX from "xlsx";

import { buildPageTextAndOffsets } from "@/lib/ingest/pageText";

function toCellString(v: unknown): string {
  if (v == null) return "";
  const s = String(v);
  return s.replace(/\s+/g, " ").trim();
}

function clampRows(rows: unknown[][], maxRows: number, maxCols: number): unknown[][] {
  const out: unknown[][] = [];
  for (let i = 0; i < rows.length && out.length < maxRows; i++) {
    const row = rows[i] ?? [];
    out.push(row.slice(0, maxCols));
  }
  return out;
}

function sheetToLines(params: { sheetName: string; sheet: XLSX.WorkSheet }): string[] {
  const { sheetName, sheet } = params;

  const rows = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    raw: false,
    blankrows: false,
    defval: "",
  }) as unknown[][];

  const clamped = clampRows(rows, 2500, 80);

  const lines: string[] = [];
  lines.push(`[Sheet] ${sheetName}`);

  for (const row of clamped) {
    const cells = (row ?? []).map(toCellString);
    // Keep empty cells to preserve column alignment a bit, but trim overall noise.
    const line = cells.join(" | ").replace(/\s+\|\s+/g, " | ").trim();
    if (line) lines.push(line);
  }

  return lines;
}

export function extractXlsxPages(bytes: Uint8Array) {
  const wb = XLSX.read(Buffer.from(bytes), { type: "buffer" });

  const pages = wb.SheetNames.map((sheetName, idx) => {
    const sheet = wb.Sheets[sheetName];
    const lines = sheet ? sheetToLines({ sheetName, sheet }) : [`[Sheet] ${sheetName}`];
    const page = idx + 1;
    return buildPageTextAndOffsets({ page, rawTexts: lines, spanIdPrefix: `p${page}_` });
  });

  return pages.length ? pages : [buildPageTextAndOffsets({ page: 1, rawTexts: [], spanIdPrefix: "p1_" })];
}

export function extractCsvPages(bytes: Uint8Array) {
  // XLSX can parse CSV and gives us a consistent row model.
  const csv = new TextDecoder("utf-8").decode(bytes);
  const wb = XLSX.read(csv, { type: "string" });
  const first = wb.SheetNames[0] ?? "Sheet1";
  const sheet = wb.Sheets[first];
  const lines = sheet ? sheetToLines({ sheetName: first, sheet }) : ["[Sheet] Sheet1"];
  return [buildPageTextAndOffsets({ page: 1, rawTexts: lines, spanIdPrefix: "p1_" })];
}

