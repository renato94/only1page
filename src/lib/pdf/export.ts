import { pdf } from "@react-pdf/renderer";
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRef, PDFString } from "pdf-lib";

import type { IngestedDoc, OnePageDoc } from "@/types/only1page";
import { OnePagePdf } from "@/lib/pdf/onepagePdf";
import { computeUnderlineTargets } from "@/lib/pdf/layout";

function pdfDateString(d = new Date()) {
  // PDF date format: D:YYYYMMDDHHmmSSZ
  const pad = (n: number, w = 2) => String(n).padStart(w, "0");
  const yyyy = d.getUTCFullYear();
  const mm = pad(d.getUTCMonth() + 1);
  const dd = pad(d.getUTCDate());
  const hh = pad(d.getUTCHours());
  const mi = pad(d.getUTCMinutes());
  const ss = pad(d.getUTCSeconds());
  return `D:${yyyy}${mm}${dd}${hh}${mi}${ss}Z`;
}

function makePdfArray(ctx: PDFDocument["context"], nums: number[]) {
  return ctx.obj(nums.map((n) => PDFNumber.of(n))) as unknown as PDFArray;
}

function setIfDict(dict: PDFDict, key: string, value: PDFRef) {
  dict.set(PDFName.of(key), value);
}

export async function buildAnnotatedExportPdf(params: {
  onepage: OnePageDoc;
  ingested: IngestedDoc;
  origin: string;
}): Promise<Uint8Array> {
  const { onepage, ingested, origin } = params;

  const spanById = new Map<string, { page: number; text: string }>();
  for (const p of ingested.pages) {
    for (const s of p.spans) spanById.set(s.span_id, { page: s.page, text: s.text });
  }

  // Render the single-page PDF first (text-only + markers).
  const docElement = OnePagePdf({ onepage, origin });
  const blob = await pdf(docElement).toBlob();
  const base = new Uint8Array(await blob.arrayBuffer());

  // Inject underline + threaded comments + link overlays.
  const pdfDoc = await PDFDocument.load(base);
  const page = pdfDoc.getPage(0);

  const existing = page.node.lookupMaybe(PDFName.of("Annots"), PDFArray);
  const annots = existing ?? (pdfDoc.context.obj([]) as unknown as PDFArray);
  if (!existing) page.node.set(PDFName.of("Annots"), annots);

  const { targets } = computeUnderlineTargets(onepage);
  for (const t of targets) {
    const url = `${origin}/view/${encodeURIComponent(onepage.doc_id)}?claim=${encodeURIComponent(
      t.claim.claim_id,
    )}`;

    // Underline markup over the chosen expression.
    const quadPoints = t.segments.flatMap((s) => s.quadPoints);
    const rectUnion = t.segments.reduce(
      (acc, s) => {
        acc[0] = Math.min(acc[0], s.rect[0]);
        acc[1] = Math.min(acc[1], s.rect[1]);
        acc[2] = Math.max(acc[2], s.rect[2]);
        acc[3] = Math.max(acc[3], s.rect[3]);
        return acc;
      },
      [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, 0, 0] as [number, number, number, number],
    );

    const now = pdfDateString();
    const underlineDict = pdfDoc.context.obj({
      Type: PDFName.of("Annot"),
      Subtype: PDFName.of("Underline"),
      Rect: [
        PDFNumber.of(rectUnion[0]),
        PDFNumber.of(rectUnion[1]),
        PDFNumber.of(rectUnion[2]),
        PDFNumber.of(rectUnion[3]),
      ],
      QuadPoints: makePdfArray(pdfDoc.context, quadPoints),
      // Color + opacity like PDFreactor markups.
      C: makePdfArray(pdfDoc.context, [0, 0.6, 0]),
      CA: PDFNumber.of(1),
      ca: PDFNumber.of(1),
      Contents: PDFString.of("Sources (see comments)"),
      T: PDFString.of("Markup"),
      M: PDFString.of(now),
      F: PDFNumber.of(4),
    });

    const underlineRef = pdfDoc.context.register(underlineDict as unknown as PDFDict);
    annots.push(underlineRef);

    // Create a popup for the underline markup (some viewers expect it for “real” comments).
    // Place it near the first underline segment.
    const s0 = t.segments[0];
    const base = s0 ? s0.commentIconRect : rectUnion;
    const popupW = 220;
    const popupH = 120;
    const px1 = Math.min(base[2] + 10, rectUnion[2] + 10);
    const py1 = Math.max(0, base[3] - popupH);
    const popupRect: [number, number, number, number] = [px1, py1, px1 + popupW, py1 + popupH];

    const popupDict = pdfDoc.context.obj({
      Subtype: PDFName.of("Popup"),
      Parent: underlineRef,
      Rect: [
        PDFNumber.of(popupRect[0]),
        PDFNumber.of(popupRect[1]),
        PDFNumber.of(popupRect[2]),
        PDFNumber.of(popupRect[3]),
      ],
      F: PDFNumber.of(4),
      Contents: PDFString.of("Markup"),
    });
    const popupRef = pdfDoc.context.register(popupDict as unknown as PDFDict);
    annots.push(popupRef);
    setIfDict(underlineDict as unknown as PDFDict, "Popup", popupRef);

    // Link overlay over each underline segment so clicking the underlined text opens the source view.
    for (const seg of t.segments) {
      const [x1, y1, x2, y2] = seg.rect;
      const linkDict = pdfDoc.context.obj({
        Type: PDFName.of("Annot"),
        Subtype: PDFName.of("Link"),
        Rect: [PDFNumber.of(x1), PDFNumber.of(y1), PDFNumber.of(x2), PDFNumber.of(y2)],
        Border: [PDFNumber.of(0), PDFNumber.of(0), PDFNumber.of(0)],
        A: {
          S: PDFName.of("URI"),
          URI: PDFString.of(url),
        },
      });
      const linkRef = pdfDoc.context.register(linkDict as unknown as PDFDict);
      annots.push(linkRef);
    }

    // Comments: attach 1+ comment entries (as replies) with verbatim quotes from supporting spans.
    const uniqueSpanIds = [...new Set(t.claim.supporting_span_ids)].slice(0, 4);
    for (let i = 0; i < uniqueSpanIds.length; i++) {
      const sid = uniqueSpanIds[i]!;
      const hit = spanById.get(sid);
      if (!hit) continue;

      const quote = hit.text.trim();
      const max = 360;
      const clipped = quote.length > max ? quote.slice(0, max).trimEnd() + "…" : quote;
      const contents = [`"${clipped}"`, "", `Source: page ${hit.page}`, `Open: ${url}`].join("\n");

      // Place comment icons adjacent to the underlined text (stagger if multiple).
      const baseRect = t.segments[Math.min(i, t.segments.length - 1)]?.commentIconRect ?? rectUnion;
      const [bx1, by1, bx2, by2] = baseRect;
      const dy = i * (Math.max(1, by2 - by1) + 2);
      const cy1 = Math.max(0, by1 - dy);
      const cy2 = Math.max(cy1 + 1, by2 - dy);

      const commentDict = pdfDoc.context.obj({
        Type: PDFName.of("Annot"),
        Subtype: PDFName.of("Text"),
        Rect: [PDFNumber.of(bx1), PDFNumber.of(cy1), PDFNumber.of(bx2), PDFNumber.of(cy2)],
        Contents: PDFString.of(contents),
        T: PDFString.of("Note"),
        Name: PDFName.of("Comment"),
        C: makePdfArray(pdfDoc.context, [1, 1, 0]),
        CA: PDFNumber.of(1),
        ca: PDFNumber.of(1),
        M: PDFString.of(now),
        Open: false,
        F: PDFNumber.of(4),
        IRT: underlineRef,
        RT: PDFName.of("R"),
        A: {
          S: PDFName.of("URI"),
          URI: PDFString.of(url),
        },
      });

      const commentRef = pdfDoc.context.register(commentDict as unknown as PDFDict);
      annots.push(commentRef);

      // Popup for the comment.
      const cPopupRect: [number, number, number, number] = [
        bx2 + 10,
        Math.max(0, cy2 - popupH),
        bx2 + 10 + popupW,
        Math.max(0, cy2 - popupH) + popupH,
      ];
      const cPopupDict = pdfDoc.context.obj({
        Subtype: PDFName.of("Popup"),
        Parent: commentRef,
        Rect: [
          PDFNumber.of(cPopupRect[0]),
          PDFNumber.of(cPopupRect[1]),
          PDFNumber.of(cPopupRect[2]),
          PDFNumber.of(cPopupRect[3]),
        ],
        F: PDFNumber.of(4),
        Contents: PDFString.of("Note"),
      });
      const cPopupRef = pdfDoc.context.register(cPopupDict as unknown as PDFDict);
      annots.push(cPopupRef);
      setIfDict(commentDict as unknown as PDFDict, "Popup", cPopupRef);
    }
  }

  const out = await pdfDoc.save();
  return new Uint8Array(out);
}

