import { nanoid } from "nanoid";

import { extractDocxPages } from "@/lib/ingest/docx";
import { buildPageTextAndOffsets } from "@/lib/ingest/pageText";
import { extractCsvPages, extractXlsxPages } from "@/lib/ingest/spreadsheet";
import { extractPdfPages } from "@/lib/pdf/ingest";
import { isProfessionId } from "@/lib/schemas/registry";
import { saveIngestedDoc, saveUploadFile } from "@/lib/storage/fs";
import type { IngestedDoc, ProfessionId } from "@/types/only1page";

type SupportedExt = "pdf" | "docx" | "xlsx" | "xls" | "csv";

function getExtension(filename: string): string {
  const base = filename.split(/[\\/]/g).pop() ?? filename;
  const idx = base.lastIndexOf(".");
  return idx >= 0 ? base.slice(idx + 1).toLowerCase() : "";
}

function detectSupportedExt(file: File): SupportedExt | null {
  const ext = getExtension(file.name);
  if (ext === "pdf" || ext === "docx" || ext === "xlsx" || ext === "xls" || ext === "csv") return ext;

  const t = (file.type ?? "").toLowerCase();
  if (t === "application/pdf") return "pdf";
  if (t === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") return "docx";
  if (t === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") return "xlsx";
  if (t === "application/vnd.ms-excel") return "xls";
  if (t === "text/csv" || t === "application/csv") return "csv";
  return null;
}

async function extractPagesForFile(file: File) {
  const ext = detectSupportedExt(file);
  if (!ext) return { ok: false as const, error: `Unsupported file type: ${file.name}` };

  const bytes = new Uint8Array(await file.arrayBuffer());

  const pages =
    ext === "pdf"
      ? await extractPdfPages(bytes)
      : ext === "docx"
        ? await extractDocxPages(bytes)
        : ext === "csv"
          ? extractCsvPages(bytes)
          : extractXlsxPages(bytes);

  return { ok: true as const, ext, bytes, pages };
}

export async function ingestDocuments(params: {
  files: File[];
  profession: string;
}): Promise<{ docId: string; profession: ProfessionId } | { error: string }> {
  const { files, profession } = params;

  if (!Array.isArray(files) || files.length === 0) return { error: "Missing file." };
  if (files.length > 5) return { error: "Too many files (max 5)." };
  if (!isProfessionId(profession)) return { error: "Unsupported profession." };

  try {
    const docId = nanoid(10);
    const combinedPages: IngestedDoc["pages"] = [];

    for (let fileIdx = 0; fileIdx < files.length; fileIdx++) {
      const file = files[fileIdx]!;
      const extracted = await extractPagesForFile(file);
      if (!extracted.ok) return { error: extracted.error };
      if (!extracted.pages.length) continue;

      // Save each source file (best-effort, not required for generation).
      await saveUploadFile(`${docId}-${fileIdx + 1}`, extracted.ext, extracted.bytes);

      for (let localPageIdx = 0; localPageIdx < extracted.pages.length; localPageIdx++) {
        const p = extracted.pages[localPageIdx]!;
        const globalPage = combinedPages.length + 1;

        // Rebuild page to guarantee offsets are consistent after we add a file marker.
        const rawTexts = p.spans.map((s) => s.text);
        if (localPageIdx === 0) {
          rawTexts.unshift(`[File] ${file.name}`);
        }

        combinedPages.push(
          buildPageTextAndOffsets({
            page: globalPage,
            rawTexts,
            spanIdPrefix: `p${globalPage}_`,
          }),
        );
      }
    }

    if (!combinedPages.length) {
      return { error: "Could not extract any readable text from these files." };
    }

    const doc: IngestedDoc = {
      doc_id: docId,
      original_filename: files.map((f) => f.name).join(" | "),
      created_at: new Date().toISOString(),
      source_file_path: `multiple_files:${docId}`,
      page_count: combinedPages.length,
      pages: combinedPages,
    };
    await saveIngestedDoc(doc);

    return { docId, profession };
  } catch (e) {
    return {
      error:
        e instanceof Error ? `Failed to ingest files: ${e.message}` : "Failed to ingest files.",
    };
  }
}

