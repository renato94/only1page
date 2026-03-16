import type { OnePageDoc, RenderedClaim } from "@/types/only1page";

// A4 in points (72dpi): 210mm × 297mm => 595.28 × 841.89
export const A4 = { width: 595.28, height: 841.89 }; // points

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function estimateHeight(onepage: OnePageDoc, scale: number) {
  // Base metrics (kept in sync with `OnePagePdf`)
  const padTop = 28 * scale;
  const padBottom = 28 * scale;
  const padX = 28 * scale;
  const contentWidth = A4.width - padX * 2;

  const baseFont = 9 * scale;
  const lineH = baseFont * 1.2;

  // Rough average Helvetica char width (~0.52em)
  const charWidth = baseFont * 0.52;
  const charsPerLine = Math.max(35, Math.floor(contentWidth / charWidth));

  let h = 0;

  // Header
  h += 11 * scale * 1.2; // title
  h += 2 * scale; // meta marginTop
  h += 8 * scale * 1.2; // meta line
  h += 10 * scale; // header marginBottom

  for (const s of onepage.sections) {
    // section marginTop
    h += 8 * scale;
    // section title + marginBottom
    h += 8 * scale * 1.2;
    h += 3 * scale;

    for (const c of s.claims) {
      const t = c.rendered_text ?? "";
      const lines = Math.max(1, Math.ceil(t.length / charsPerLine));
      h += lines * lineH;
      h += 2 * scale; // bullet row marginBottom
    }
  }

  const available = A4.height - padTop - padBottom;
  return { required: h, available };
}

export function chooseScale(onepage: OnePageDoc) {
  // Binary search scale: try to keep readable, but guarantee a single page.
  const minScale = 0.62; // ~5.6pt base font
  const maxScale = 1.0;

  let lo = minScale;
  let hi = maxScale;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    const { required, available } = estimateHeight(onepage, mid);
    if (required <= available) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  // If even minScale doesn't fit, we still return minScale; content may overflow,
  // but upstream generation is tuned for concise bullets to avoid this.
  return clamp(lo, minScale, maxScale);
}

export type UnderlineSegment = {
  rect: [number, number, number, number];
  quadPoints: number[]; // 8 numbers
  // Suggestion for placing comment icons near this segment
  commentIconRect: [number, number, number, number];
};

export type UnderlineTarget = {
  claim: RenderedClaim;
  textRange: { start: number; end: number };
  segments: UnderlineSegment[];
};

function chooseExpressionRange(text: string): { start: number; end: number } {
  const t = text.trim();
  if (!t) return { start: 0, end: 0 };

  const colon = t.indexOf(":");
  if (colon >= 0 && colon < t.length - 2) {
    // Prefer the key expression after ":" (usually the concrete item being asserted)
    let start = colon + 1;
    while (start < t.length && t[start] === " ") start++;
    let end = Math.min(t.length, start + 60);
    // Stop early at a natural boundary
    const stopChars = [",", ";", ".", "·"];
    for (let i = start + 8; i < end; i++) {
      if (stopChars.includes(t[i]!)) {
        end = i;
        break;
      }
    }
    return { start, end: Math.max(start + 6, end) };
  }

  // Otherwise underline the first clause.
  let end = Math.min(t.length, 50);
  for (let i = 12; i < end; i++) {
    if (t[i] === "," || t[i] === ";" || t[i] === ".") {
      end = i;
      break;
    }
  }
  return { start: 0, end: Math.max(8, end) };
}

export function computeUnderlineTargets(onepage: OnePageDoc): { scale: number; targets: UnderlineTarget[] } {
  const scale = chooseScale(onepage);

  const padTop = 28 * scale;
  const padX = 28 * scale;
  const contentWidth = A4.width - padX * 2;

  const baseFont = 9 * scale;
  const lineH = baseFont * 1.2;
  const charWidth = baseFont * 0.52;
  const charsPerLine = Math.max(35, Math.floor(contentWidth / charWidth));

  // Cursor from top (convert to PDF coords at the end)
  let yTop = A4.height - padTop;

  // Header
  yTop -= 11 * scale * 1.2; // title line
  yTop -= 2 * scale; // meta marginTop
  yTop -= 8 * scale * 1.2; // meta line
  yTop -= 10 * scale; // header marginBottom

  const targets: UnderlineTarget[] = [];

  const icon = 10 * scale;
  const bulletIndent = 10 * scale; // kept in sync with `OnePagePdf` bullet width
  const xTextStart = padX + bulletIndent;
  const xTextEnd = padX + contentWidth;

  for (const s of onepage.sections) {
    yTop -= 8 * scale; // section marginTop
    yTop -= 8 * scale * 1.2; // section title line
    yTop -= 3 * scale; // title marginBottom

    for (const c of s.claims) {
      const t = c.rendered_text ?? "";
      const lines = Math.max(1, Math.ceil(t.length / charsPerLine));

      const range = chooseExpressionRange(t);
      if (range.end > range.start) {
        const startLine = Math.floor(range.start / charsPerLine);
        const endLine = Math.floor((range.end - 1) / charsPerLine);

        const segments: UnderlineSegment[] = [];
        for (let line = startLine; line <= endLine; line++) {
          const lineStartIdx = line * charsPerLine;
          const segStart = line === startLine ? range.start : lineStartIdx;
          const segEnd = line === endLine ? range.end : lineStartIdx + charsPerLine;

          const colStart = segStart - lineStartIdx;
          const colEnd = segEnd - lineStartIdx;

          const x1 = clamp(xTextStart + colStart * charWidth, xTextStart, xTextEnd - 1);
          const x2 = clamp(xTextStart + colEnd * charWidth, xTextStart + 1, xTextEnd);

          const top = yTop - line * lineH;
          const bottom = top - lineH;

          const rect: [number, number, number, number] = [x1, bottom, x2, top];
          const quadPoints = [x1, top, x2, top, x1, bottom, x2, bottom];

          // Place comment icons near the end of the underlined segment, but not past the content box.
          const iconX2 = clamp(x2 + 8 * scale, xTextStart + icon, xTextEnd);
          const iconX1 = clamp(iconX2 - icon, xTextStart, xTextEnd - icon);
          const iconY2 = clamp(top - 1 * scale, 0, A4.height);
          const iconY1 = clamp(iconY2 - icon, 0, A4.height);

          segments.push({
            rect,
            quadPoints,
            commentIconRect: [iconX1, iconY1, iconX2, iconY2],
          });
        }

        if (segments.length > 0) {
          targets.push({ claim: c, textRange: range, segments });
        }
      }

      // Advance cursor past this bullet row.
      yTop -= lines * lineH;
      yTop -= 2 * scale; // bullet row marginBottom
    }
  }

  return { scale, targets };
}

