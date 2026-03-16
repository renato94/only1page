import { NextResponse } from "next/server";

import { getIngestedDoc } from "@/lib/storage/fs";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const docId = url.searchParams.get("docId") ?? "";
  const pageStr = url.searchParams.get("page") ?? "";
  const page = Number(pageStr);

  if (!docId) {
    return NextResponse.json({ error: "Missing docId." }, { status: 400 });
  }
  if (!Number.isFinite(page) || page < 1) {
    return NextResponse.json({ error: "Invalid page." }, { status: 400 });
  }

  const doc = await getIngestedDoc(docId);
  if (!doc) return NextResponse.json({ error: "Not found." }, { status: 404 });

  const p = doc.pages.find((x) => x.page === page);
  if (!p) return NextResponse.json({ error: "Page not found." }, { status: 404 });

  return NextResponse.json({
    docId,
    page,
    normalized_text: p.normalized_text,
  });
}

