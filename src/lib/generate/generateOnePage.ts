import { analyzeUploadedDocs, extractClaimsForSection, planSectionsFromAnalysis } from "@/lib/llm/openai";
import { getProfessionSchema, isProfessionId } from "@/lib/schemas/registry";
import { getIngestedDoc, saveOnePage } from "@/lib/storage/fs";
import type { IngestedDoc, OnePageDoc, ProfessionId, RenderedClaim, SectionId, Span } from "@/types/only1page";

export type GenerateProgressEvent =
  | { type: "stage"; stage: "load_doc" | "analyze_docs" | "plan_sections" | "finalize" | "save" }
  | {
      type: "section";
      idx: number; // 1-indexed
      total: number;
      section_id: SectionId;
      title: string;
    }
  | { type: "done" };

function scoreSpanByKeywords(span: Span, keywords: string[]) {
  const t = span.text.toLowerCase();
  let score = 0;
  for (const k of keywords) {
    const kk = k.trim().toLowerCase();
    if (!kk) continue;
    if (kk === "?") {
      if (t.includes("?")) score += 1;
      continue;
    }
    if (t.includes(kk)) score += 1;
  }
  return score;
}

function selectRelevantSpansByKeywords(doc: IngestedDoc, keywords: string[], maxSpans = 200): Span[] {
  const all = doc.pages.flatMap((p) => p.spans);
  const scored = all
    .map((s, idx) => ({ s, idx, score: scoreSpanByKeywords(s, keywords) }))
    .filter((x) => x.score > 0);

  const candidates =
    scored.length > 0 ? scored : all.slice(0, 160).map((s, idx) => ({ s, idx, score: 0 }));

  // Prefer earlier spans when ties.
  const sorted = candidates.sort((a, b) => b.score - a.score || a.s.page - b.s.page || a.idx - b.idx);
  return sorted.slice(0, maxSpans).map((x) => x.s);
}

type FileGroup = { file_name: string; spans: Span[] };

function splitDocIntoFiles(doc: IngestedDoc): FileGroup[] {
  const files: FileGroup[] = [];
  let current: FileGroup | null = null;

  for (const page of doc.pages) {
    for (const span of page.spans) {
      const t = span.text.trim();
      if (t.startsWith("[File]")) {
        const name = t.replace(/^\[File\]\s*/i, "").trim() || "Unknown file";
        current = { file_name: name, spans: [] };
        files.push(current);
        // Include the marker itself as evidence for doc-map style bullets.
        current.spans.push(span);
        continue;
      }
      if (!current) {
        current = { file_name: "Unknown file", spans: [] };
        files.push(current);
      }
      current.spans.push(span);
    }
  }

  return files.filter((f) => f.spans.length > 0);
}

function pickRepresentativeSpans(spans: Span[], max = 80): Span[] {
  const first = spans.slice(0, 40);
  const scored = spans
    .map((s, idx) => {
      const t = s.text.trim();
      let score = 0;
      if (t.startsWith("[File]")) score += 50;
      if (/\b(must|shall|required|cannot|prohibited|limit|risk|warning)\b/i.test(t)) score += 8;
      if (/\?/.test(t)) score += 3;
      if (/[0-9]/.test(t)) score += 4;
      if (/[$€£]/.test(t)) score += 2;
      if (t.length > 0 && t.length <= 140) score += 1; // headings / bullets tend to be short
      return { s, idx, score };
    })
    .sort((a, b) => b.score - a.score || a.idx - b.idx)
    .slice(0, max);

  const out: Span[] = [];
  const seen = new Set<string>();
  for (const s of [...first, ...scored.map((x) => x.s)]) {
    if (seen.has(s.span_id)) continue;
    seen.add(s.span_id);
    out.push(s);
    if (out.length >= max) break;
  }
  return out;
}

export async function generateOnePage(params: {
  docId: string;
  profession: string;
  onProgress?: (evt: GenerateProgressEvent) => void;
}): Promise<{ ok: true } | { error: string }> {
  const { docId, profession, onProgress } = params;

  if (!isProfessionId(profession)) {
    return { error: "Unsupported profession." };
  }
  const profId = profession as ProfessionId;
  const { schema, priorities } = getProfessionSchema(profId);

  onProgress?.({ type: "stage", stage: "load_doc" });
  const doc = await getIngestedDoc(docId);
  if (!doc) return { error: "Document not found. Re-upload." };

  const spanById = new Map<string, Span>();
  for (const p of doc.pages) {
    for (const s of p.spans) spanById.set(s.span_id, s);
  }

  const sections: OnePageDoc["sections"] = [];

  // 1) Analyze each uploaded file + how they fit together.
  onProgress?.({ type: "stage", stage: "analyze_docs" });
  const fileGroups = splitDocIntoFiles(doc);
  const analysis = await (async () => {
    try {
      return await analyzeUploadedDocs({
        profession_label: schema.label,
        files: fileGroups.map((f) => ({
          file_name: f.file_name,
          spans: pickRepresentativeSpans(f.spans, 70).map((s) => ({
            span_id: s.span_id,
            page: s.page,
            text: s.text,
          })),
        })),
      });
    } catch (e) {
      // Fallback: keep generation running even if analysis fails/refuses.
      return {
        files: fileGroups.map((f) => ({
          file_name: f.file_name,
          doc_type: "unknown",
          summary: `Extracted text from ${f.file_name}.`,
          key_entities: [],
          key_terms: [],
          reliability_notes: [],
          relevance_to_set: "medium" as const,
        })),
        corpus: {
          intent_hypothesis: `Create a one-page synthesis for a ${schema.label}.`,
          how_docs_fit_together: "Multiple files were uploaded; treat them as one set unless clearly unrelated.",
          conflicts_or_mismatches: [],
          missing_info: [],
          recommended_focus: [],
        },
      };
    }
  })();

  // 2) Plan a content-driven set of sections (not fixed to the profession schema).
  onProgress?.({ type: "stage", stage: "plan_sections" });
  const planned = await (async () => {
    try {
      return await planSectionsFromAnalysis({
        profession_label: schema.label,
        analysis,
      });
    } catch {
      // Fallback to the role schema keywords.
      return schema.sections.map((s) => ({
        section_id: s.section_id,
        title: s.title,
        priority: s.priority,
        max_claims: s.max_claims,
        retrieval_keywords: s.include_keywords,
      }));
    }
  })();

  // Always include a doc-map section first to show what each file is and whether it belongs.
  const planWithDocMap = [
    {
      section_id: "custom_doc_map" as const,
      title: "Document map (what’s here + what matters)",
      priority: 10,
      max_claims: 6,
      retrieval_keywords: ["[File]", "file", ...analysis.files.flatMap((f) => f.file_name.split(/\s+/g)).slice(0, 12)],
    },
    ...planned,
  ];

  // Merge base priorities with planned section priorities (custom sections included).
  const mergedPriorities: Record<string, number> = { ...priorities };
  for (const s of planWithDocMap) mergedPriorities[s.section_id] = s.priority;

  const totalSections = planWithDocMap.length;
  for (let i = 0; i < planWithDocMap.length; i++) {
    const section = planWithDocMap[i]!;
    onProgress?.({
      type: "section",
      idx: i + 1,
      total: totalSections,
      section_id: section.section_id as SectionId,
      title: section.title,
    });
    const spans = selectRelevantSpansByKeywords(doc, section.retrieval_keywords, 220);
    const extracted = await extractClaimsForSection({
      section_id: section.section_id as SectionId,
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
        section_id: section.section_id as SectionId,
        rendered_text: c.text,
        source_file: doc.source_file_path,
        page: span.page,
        char_start: span.char_start,
        char_end: span.char_end,
        supporting_span_ids: c.supporting_span_ids,
      });
    }

    sections.push({
      section_id: section.section_id as SectionId,
      title: section.title,
      claims: renderedClaims,
    });
  }

  onProgress?.({ type: "stage", stage: "finalize" });
  // No word-limit trimming. One-page constraint is handled at PDF render time
  // by auto-scaling font sizes/spacing.
  let onepage: OnePageDoc = {
    doc_id: doc.doc_id,
    profession: profId,
    created_at: new Date().toISOString(),
    word_budget: 0,
    sections: sections.filter((s) => s.claims.length > 0),
  };

  // Safety: if extraction failed everywhere, do a last-pass generic synthesis
  // so the user never gets an empty one-pager.
  if (onepage.sections.length === 0) {
    const fallbackSpans = selectRelevantSpansByKeywords(
      doc,
      [
        "must",
        "should",
        "risk",
        "deadline",
        "cost",
        "scope",
        "plan",
        "next",
        "recommend",
        "decision",
        "summary",
      ],
      260,
    );
    const extracted = await extractClaimsForSection({
      section_id: "custom_key_takeaways",
      section_title: "Key takeaways",
      spans: fallbackSpans,
      max_claims: 10,
    });

    const renderedClaims: RenderedClaim[] = [];
    for (const c of extracted) {
      const firstSpanId = c.supporting_span_ids[0];
      const span = firstSpanId ? spanById.get(firstSpanId) : null;
      if (!span) continue;
      renderedClaims.push({
        claim_id: c.claim_id,
        section_id: "custom_key_takeaways",
        rendered_text: c.text,
        source_file: doc.source_file_path,
        page: span.page,
        char_start: span.char_start,
        char_end: span.char_end,
        supporting_span_ids: c.supporting_span_ids,
      });
    }

    if (renderedClaims.length > 0) {
      onepage = {
        ...onepage,
        sections: [
          {
            section_id: "custom_key_takeaways",
            title: "Key takeaways",
            claims: renderedClaims,
          },
        ],
      };
    }
  }

  onProgress?.({ type: "stage", stage: "save" });
  await saveOnePage(onepage);
  onProgress?.({ type: "done" });
  return { ok: true };
}

