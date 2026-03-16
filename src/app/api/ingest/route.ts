import { NextResponse } from "next/server";

import { ingestDocuments } from "@/lib/ingest/ingestDocuments";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const fileLikes = formData.getAll("file");
    const profession = formData.get("profession");

    const files = fileLikes.filter((x): x is File => x instanceof File);
    if (!files.length) {
      return NextResponse.json({ error: "Missing file." }, { status: 400 });
    }
    if (files.length > 5) {
      return NextResponse.json({ error: "Too many files (max 5)." }, { status: 400 });
    }
    if (typeof profession !== "string" || !profession) {
      return NextResponse.json({ error: "Missing profession." }, { status: 400 });
    }

    const result = await ingestDocuments({ files, profession });
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Ingest failed." },
      { status: 500 },
    );
  }
}

