import type { IngestedDoc, SchemaSectionId, Span } from "@/types/only1page";

export type SectionSpec = {
  section_id: SchemaSectionId;
  title: string;
  priority: number; // higher = more important
  max_claims: number;
  include_keywords: string[];
  exclude_keywords?: string[];
};

export type ProfessionSchema = {
  id: string;
  label: string;
  sections: SectionSpec[];
};

export type SectionPriorities = Record<SchemaSectionId, number>;

function scoreSpan(span: Span, keywords: string[]) {
  const t = span.text.toLowerCase();
  let score = 0;
  for (const k of keywords) {
    if (!k) continue;
    if (k === "?") {
      if (t.includes("?")) score += 1;
      continue;
    }
    if (t.includes(k.toLowerCase())) score += 1;
  }
  return score;
}

export function buildPriorities(sections: SectionSpec[]): SectionPriorities {
  return sections.reduce((acc, s) => {
    acc[s.section_id] = s.priority;
    return acc;
  }, {} as SectionPriorities);
}

export function selectRelevantSpansForSection(
  doc: IngestedDoc,
  section: SectionSpec,
  opts?: { maxSpans?: number },
): Span[] {
  const all = doc.pages.flatMap((p) => p.spans);
  const scored = all
    .map((s) => ({ s, score: scoreSpan(s, section.include_keywords) }))
    .filter((x) => x.score > 0);

  // If keyword matching yields nothing, fall back to a small leading slice of spans.
  const candidates =
    scored.length > 0
      ? scored
      : all.slice(0, 120).map((s) => ({ s, score: 0 }));

  // Prefer earlier spans when ties (documents usually define purpose/constraints early).
  const sorted = candidates
    .map((x, idx) => ({ ...x, idx }))
    .sort((a, b) => b.score - a.score || a.s.page - b.s.page || a.idx - b.idx);

  const maxSpans = opts?.maxSpans ?? 180;
  return sorted.slice(0, maxSpans).map((x) => x.s);
}

