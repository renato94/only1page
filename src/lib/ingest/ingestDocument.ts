import { nanoid } from "nanoid";

import { extractDocxPages } from "@/lib/ingest/docx";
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

  // Fallback to mime when extension is missing (common in some browsers).
  const t = (file.type ?? "").toLowerCase();
  if (t === "application/pdf") return "pdf";
  if (t === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") return "docx";
  if (t === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") return "xlsx";
  if (t === "application/vnd.ms-excel") return "xls";
  if (t === "text/csv" || t === "application/csv") return "csv";
  return null;
}

export async function ingestDocument(params: {
  file: File;
  profession: string;
}): Promise<{ docId: string; profession: ProfessionId } | { error: string }> {
  const { file, profession } = params;

  if (!file) return { error: "Missing file." };
  if (!isProfessionId(profession)) return { error: "Unsupported profession." };

  const ext = detectSupportedExt(file);
  if (!ext) {
    return { error: "Unsupported file type. Upload a PDF, DOCX, XLSX, or CSV." };
  }

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const docId = nanoid(10);

    const sourcePath = await saveUploadFile(docId, ext, bytes);

    const pages =
      ext === "pdf"
        ? await extractPdfPages(bytes)
        : ext === "docx"
          ? await extractDocxPages(bytes)
          : ext === "csv"
            ? extractCsvPages(bytes)
            : extractXlsxPages(bytes);

    if (!pages.length) {
      return { error: "Could not extract any readable text from this file." };
    }

    const doc: IngestedDoc = {
      doc_id: docId,
      original_filename: file.name,
      created_at: new Date().toISOString(),
      source_file_path: sourcePath,
      page_count: pages.length,
      pages,
    };
    await saveIngestedDoc(doc);

    return { docId, profession };
  } catch (e) {
    return {
      error:
        e instanceof Error ? `Failed to ingest file: ${e.message}` : "Failed to ingest file.",
    };
  }
}

