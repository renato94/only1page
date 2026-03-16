import type { OnePageDoc, RenderedClaim, SectionId } from "@/types/only1page";

export type SectionPriority = Partial<Record<SectionId, number>> & Record<string, number>;

function wordCount(s: string): number {
  const t = s.trim();
  if (!t) return 0;
  return t.split(/\s+/).length;
}

export function countOnePageWords(onepage: OnePageDoc): number {
  let n = 0;
  for (const section of onepage.sections) {
    // headings are tiny but included to keep the budget honest
    n += wordCount(section.title);
    for (const c of section.claims) n += wordCount(c.rendered_text);
  }
  return n;
}

export function enforceWordBudget(
  onepage: OnePageDoc,
  opts: { wordBudget: number; priorities: SectionPriority },
): OnePageDoc {
  const budget = opts.wordBudget;
  const priorities = opts.priorities;

  // Work on a copy.
  const next: OnePageDoc = {
    ...onepage,
    word_budget: budget,
    sections: onepage.sections.map((s) => ({ ...s, claims: [...s.claims] })),
  };

  // Never keep title-only sections.
  next.sections = next.sections.filter((s) => s.claims.length > 0);

  let total = countOnePageWords(next);
  if (total <= budget) return next;

  type Candidate = {
    sectionIdx: number;
    claimIdx: number;
    priority: number;
    words: number;
    claim: RenderedClaim;
  };

  const candidates: Candidate[] = [];
  next.sections.forEach((section, sectionIdx) => {
    const priority = priorities[section.section_id] ?? 0;
    section.claims.forEach((claim, claimIdx) => {
      candidates.push({
        sectionIdx,
        claimIdx,
        priority,
        words: wordCount(claim.rendered_text),
        claim,
      });
    });
  });

  // Drop lowest priority first; within same priority, drop longest first.
  candidates.sort((a, b) => a.priority - b.priority || b.words - a.words);

  const toDrop = new Set<string>();
  for (const c of candidates) {
    if (total <= budget) break;
    toDrop.add(c.claim.claim_id);
    total -= c.words;
  }

  next.sections = next.sections.map((s) => ({
    ...s,
    claims: s.claims.filter((c) => !toDrop.has(c.claim_id)),
  }));

  // Never keep title-only sections after trimming.
  next.sections = next.sections.filter((s) => s.claims.length > 0);

  return next;
}

