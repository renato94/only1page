import { AppShell } from "@/components/app-shell";
import { GenerateClient } from "@/components/generate-client";

export default async function GeneratePage({
  searchParams,
}: {
  searchParams: Promise<{ docId?: string; profession?: string }>;
}) {
  const { docId, profession } = await searchParams;

  return (
    <AppShell
      title="Generate"
      subtitle={docId ? `doc: ${docId}` : "No document selected"}
    >
      <GenerateClient docId={docId ?? null} profession={profession ?? null} />
    </AppShell>
  );
}

