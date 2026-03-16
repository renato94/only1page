import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { OnePageViewer } from "@/components/onepage-viewer";
import { Button } from "@/components/ui/button";
import { getOnePage } from "@/lib/storage/fs";

export default async function ViewPage({
  params,
  searchParams,
}: {
  params: Promise<{ docId: string }>;
  searchParams: Promise<{ claim?: string }>;
}) {
  const { docId } = await params;
  const { claim } = await searchParams;
  const onepage = await getOnePage(docId);

  return (
    <AppShell
      title="One page"
      subtitle={`doc: ${docId}`}
      right={
        <div className="flex items-center gap-2">
          <Button asChild variant="secondary" size="sm">
            <Link href={`/api/export/${docId}`}>Export PDF</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/upload">New upload</Link>
          </Button>
        </div>
      }
    >
      {!onepage ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600">
          Not generated yet. Go to{" "}
          <Link
            className="text-zinc-950 underline underline-offset-4"
            href={`/generate?docId=${encodeURIComponent(docId)}`}
          >
            Generate
          </Link>
          .
        </div>
      ) : (
        <OnePageViewer onepage={onepage} initialClaimId={claim ?? null} />
      )}
    </AppShell>
  );
}

