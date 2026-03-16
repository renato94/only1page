import { NextResponse } from "next/server";

import { generateOnePage } from "@/lib/generate/generateOnePage";
import { buildAnnotatedExportPdf } from "@/lib/pdf/export";
import { getIngestedDoc, getOnePage, saveExportPdf } from "@/lib/storage/fs";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as unknown;
    const docId = (body as { docId?: unknown })?.docId;
    const profession = (body as { profession?: unknown })?.profession;
    const stream = (body as { stream?: unknown })?.stream;

    if (typeof docId !== "string" || !docId) {
      return NextResponse.json({ error: "Missing docId." }, { status: 400 });
    }
    if (typeof profession !== "string" || !profession) {
      return NextResponse.json({ error: "Missing profession." }, { status: 400 });
    }

    const wantsStream = stream === true;
    if (!wantsStream) {
      const result = await generateOnePage({ docId, profession });
      if ("error" in result) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }

      // Build & cache the annotated export PDF as part of generation pipeline.
      const origin = new URL(req.url).origin;
      const onepage = await getOnePage(docId);
      const ingested = await getIngestedDoc(docId);
      if (onepage && ingested) {
        const bytes = await buildAnnotatedExportPdf({ onepage, ingested, origin });
        await saveExportPdf(docId, bytes);
      }

      return NextResponse.json(result);
    }

    const encoder = new TextEncoder();
    const rs = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (obj: unknown) => {
          controller.enqueue(encoder.encode(`${JSON.stringify(obj)}\n`));
        };

        try {
          const result = await generateOnePage({
            docId,
            profession,
            onProgress: (evt) => send(evt),
          });
          if ("error" in result) {
            send({ type: "error", error: result.error });
            controller.close();
            return;
          }

          // Build & cache the annotated export PDF as part of generation pipeline.
          send({ type: "stage", stage: "export_pdf" });
          const origin = new URL(req.url).origin;
          const onepage = await getOnePage(docId);
          const ingested = await getIngestedDoc(docId);
          if (onepage && ingested) {
            const bytes = await buildAnnotatedExportPdf({ onepage, ingested, origin });
            await saveExportPdf(docId, bytes);
          }
          send({ type: "stage", stage: "save_pdf" });
        } catch (e) {
          send({ type: "error", error: e instanceof Error ? e.message : "Generate failed." });
        } finally {
          controller.close();
        }
      },
    });

    return new NextResponse(rs, {
      status: 200,
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Generate failed." },
      { status: 500 },
    );
  }
}

