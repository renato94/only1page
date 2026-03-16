import { NextResponse } from "next/server";

import { buildAnnotatedExportPdf } from "@/lib/pdf/export";
import { getExportPdf, getIngestedDoc, getOnePage, saveExportPdf } from "@/lib/storage/fs";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ docId: string }> },
) {
  const { docId } = await params;

  // Prefer the prebuilt export from the generate pipeline.
  const cached = await getExportPdf(docId);
  if (cached) {
    return new NextResponse(Buffer.from(cached), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${docId}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const onepage = await getOnePage(docId);
  if (!onepage) {
    return NextResponse.json({ error: "Not generated yet." }, { status: 404 });
  }
  const ingested = await getIngestedDoc(docId);
  if (!ingested) {
    return NextResponse.json({ error: "Source not found. Re-upload." }, { status: 404 });
  }

  const origin = new URL(req.url).origin;
  const bytes = await buildAnnotatedExportPdf({ onepage, ingested, origin });
  // Backfill cache for older docs (or if export was deleted).
  await saveExportPdf(docId, bytes);

  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${docId}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}

export const runtime = "nodejs";

