"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type ProgressEvt =
  | {
      type: "stage";
      stage:
        | "load_doc"
        | "analyze_docs"
        | "plan_sections"
        | "finalize"
        | "save"
        | "export_pdf"
        | "save_pdf";
    }
  | { type: "section"; idx: number; total: number; title: string }
  | { type: "done" }
  | { type: "error"; error: string };

function stageLabel(stage: ProgressEvt & { type: "stage" }) {
  switch (stage.stage) {
    case "load_doc":
      return "Loading extracted text";
    case "analyze_docs":
      return "Analyzing uploads";
    case "plan_sections":
      return "Planning the best structure";
    case "finalize":
      return "Finalizing one page";
    case "save":
      return "Saving";
    case "export_pdf":
      return "Building annotated PDF";
    case "save_pdf":
      return "Caching export";
  }
}

export function GenerateClient({
  docId,
  profession,
}: {
  docId: string | null;
  profession: string | null;
}) {
  const router = useRouter();
  const [isPending, setIsPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [progress, setProgress] = React.useState<{
    percent: number;
    label: string;
    details?: string;
  } | null>(null);

  async function runGenerateWithProgress() {
    if (!docId || !profession) return;
    setError(null);
    setIsPending(true);
    setProgress({ percent: 2, label: "Starting…" });

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ docId, profession, stream: true }),
      });

      if (!res.ok) {
        const json = (await res.json()) as { error?: string };
        throw new Error(json?.error ?? "Generation failed.");
      }
      if (!res.body) throw new Error("Streaming not supported in this environment.");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";

      const updateFromEvt = (evt: ProgressEvt) => {
        if (evt.type === "error") throw new Error(evt.error);
        if (evt.type === "stage") {
          const label = stageLabel(evt);
          const percent =
            evt.stage === "load_doc"
              ? 8
              : evt.stage === "analyze_docs"
                ? 22
                : evt.stage === "plan_sections"
                  ? 35
                  : evt.stage === "finalize"
                    ? 92
                    : evt.stage === "export_pdf"
                      ? 96
                      : 98;
          setProgress({ percent, label });
        } else if (evt.type === "section") {
          const total = Math.max(1, evt.total);
          const idx = Math.max(1, Math.min(evt.idx, total));
          const percent = 40 + Math.round(((idx - 1) / total) * 48); // 40–88
          setProgress({
            percent,
            label: `Writing sections (${idx}/${total})`,
            details: evt.title,
          });
        } else if (evt.type === "done") {
          setProgress({ percent: 100, label: "Done" });
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });

        // NDJSON: handle complete lines
        while (true) {
          const nl = buf.indexOf("\n");
          if (nl < 0) break;
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line) continue;
          const evt = JSON.parse(line) as ProgressEvt;
          updateFromEvt(evt);
        }
      }

      router.push(`/view/${encodeURIComponent(docId)}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed.");
      setProgress(null);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Generate one page</CardTitle>
          <CardDescription>
            One call per section. Deterministic temperature. Schema-validated output.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="text-sm text-zinc-700">
            <div>
              <span className="text-zinc-500">docId:</span>{" "}
              <span className="font-mono">{docId ?? "—"}</span>
            </div>
            <div>
              <span className="text-zinc-500">profession:</span>{" "}
              <span className="font-mono">{profession ?? "—"}</span>
            </div>
          </div>

          {error ? (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          {progress ? (
            <div className="rounded-md border border-zinc-200 bg-white px-3 py-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="font-medium text-zinc-900">{progress.label}</div>
                <div className="font-mono text-xs text-zinc-600">{progress.percent}%</div>
              </div>
              {progress.details ? (
                <div className="mt-0.5 text-xs text-zinc-600">{progress.details}</div>
              ) : null}
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                <div
                  className="h-full bg-zinc-900 transition-[width] duration-300 ease-out"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            <Button
              disabled={!docId || !profession || isPending}
              onClick={runGenerateWithProgress}
            >
              {isPending ? "Generating…" : "Generate"}
            </Button>
            <Button
              variant="secondary"
              disabled={isPending}
              onClick={() => router.push("/upload")}
            >
              Start over
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

