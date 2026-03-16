import { nanoid } from "nanoid";

import { extractPdfPages } from "@/lib/pdf/ingest";
import { isProfessionId } from "@/lib/schemas/registry";
import { saveIngestedDoc, saveUploadFile } from "@/lib/storage/fs";
import type { IngestedDoc, ProfessionId } from "@/types/only1page";

export async function ingestPdf(params: {
  file: File;
  profession: string;
}): Promise<{ docId: string; profession: ProfessionId } | { error: string }> {
  const { file, profession } = params;

  if (!file) return { error: "Missing PDF file." };
  if (!isProfessionId(profession)) {
    return { error: "Unsupported profession." };
  }
  if (file.type && file.type !== "application/pdf") {
    return { error: "Only PDFs are supported in MVP." };
  }

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const docId = nanoid(10);
    const sourcePath = await saveUploadFile(docId, "pdf", bytes);
    const pages = await extractPdfPages(bytes);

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
        e instanceof Error
          ? `Failed to ingest PDF: ${e.message}`
          : "Failed to ingest PDF.",
    };
  }
}

