"use server";

// Legacy server actions (not used by UI anymore).
// Kept for now but routed through the new registry to avoid breaking builds.
import { ingestDocuments } from "@/lib/ingest/ingestDocuments";
import { enforceWordBudget } from "@/lib/compression/wordBudget";
import { extractClaimsForSection } from "@/lib/llm/openai";
import { getProfessionSchema, isProfessionId } from "@/lib/schemas/registry";
import { selectRelevantSpansForSection } from "@/lib/schemas/types";
import { getIngestedDoc, saveOnePage } from "@/lib/storage/fs";
import type { OnePageDoc, ProfessionId, RenderedClaim, Span } from "@/types/only1page";

export async function ingestPdfAction(
  _prevState: { error?: string } | null,
  formData: FormData,
) {
  const fileLikes = formData.getAll("file");
  const profession = formData.get("profession");

  // Avoid relying on global File existing in all runtimes.
  const files = fileLikes.filter(
    (x): x is File =>
      !!x &&
      typeof x === "object" &&
      typeof (x as { arrayBuffer?: unknown }).arrayBuffer === "function",
  );

  if (!files.length) {
    return { error: "Missing file." };
  }
  if (files.length > 5) {
    return { error: "Too many files (max 5)." };
  }
  if (typeof profession !== "string" || !profession) {
    return { error: "Missing profession." };
  }

  try {
    const result = await ingestDocuments({ files, profession });
    if ("error" in result) return { error: result.error };
    return { docId: result.docId, profession: result.profession satisfies ProfessionId };
  } catch (e) {
    return {
      error:
        e instanceof Error
          ? `Failed to ingest file: ${e.message}`
          : "Failed to ingest file.",
    };
  }
}

export async function generateOnePageAction(docId: string, profession: string) {
  if (!isProfessionId(profession)) throw new Error("Unsupported profession.");
  const { schema, priorities } = getProfessionSchema(profession);

  const doc = await getIngestedDoc(docId);
  if (!doc) throw new Error("Document not found. Re-upload.");

  const spanById = new Map<string, Span>();
  for (const p of doc.pages) {
    for (const s of p.spans) spanById.set(s.span_id, s);
  }

  const sections: OnePageDoc["sections"] = [];

  for (const section of schema.sections) {
    const spans = selectRelevantSpansForSection(doc, section);
    const extracted = await extractClaimsForSection({
      section_id: section.section_id,
      section_title: section.title,
      spans,
      max_claims: section.max_claims,
    });

    const renderedClaims: RenderedClaim[] = [];
    for (const c of extracted) {
      const firstSpanId = c.supporting_span_ids[0];
      const span = firstSpanId ? spanById.get(firstSpanId) : null;
      if (!span) continue; // trust: drop if missing evidence

      renderedClaims.push({
        claim_id: c.claim_id,
        section_id: section.section_id,
        rendered_text: c.text,
        source_file: doc.source_file_path,
        page: span.page,
        char_start: span.char_start,
        char_end: span.char_end,
        supporting_span_ids: c.supporting_span_ids,
      });
    }

    sections.push({
      section_id: section.section_id,
      title: section.title,
      claims: renderedClaims,
    });
  }

  const draft: OnePageDoc = {
    doc_id: doc.doc_id,
    profession,
    created_at: new Date().toISOString(),
    word_budget: 420,
    sections,
  };

  const onepage = enforceWordBudget(draft, {
    wordBudget: 420,
    priorities,
  });

  await saveOnePage(onepage);
}

