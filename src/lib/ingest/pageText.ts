import type { Span } from "@/types/only1page";

export function normalizeSpanText(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

export function buildPageTextAndOffsets(params: {
  page: number;
  rawTexts: string[];
  spanIdPrefix?: string;
}): { page: number; normalized_text: string; spans: Span[] } {
  const { page, rawTexts, spanIdPrefix } = params;

  let cursor = 0;
  let acc = "";
  const spans: Span[] = [];

  rawTexts.forEach((t, idx) => {
    const text = normalizeSpanText(t);
    if (!text) return;

    const needsSpace = acc.length > 0 && !acc.endsWith(" ");
    const prefix = needsSpace ? " " : "";
    const char_start = cursor + prefix.length;
    acc += prefix + text;
    cursor = acc.length;

    spans.push({
      span_id: `${spanIdPrefix ?? `p${page}_`}${idx}`,
      page,
      text,
      char_start,
      char_end: cursor,
    });
  });

  return { page, normalized_text: acc, spans };
}

