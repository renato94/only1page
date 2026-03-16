"use client";

import * as React from "react";

import type { OnePageDoc, RenderedClaim } from "@/types/only1page";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function buildExcerpt(text: string, start: number, end: number) {
  const safeStart = clamp(start, 0, text.length);
  const safeEnd = clamp(end, safeStart, text.length);
  const window = 180;
  const from = clamp(safeStart - window, 0, text.length);
  const to = clamp(safeEnd + window, 0, text.length);

  const prefix = text.slice(from, safeStart);
  const hit = text.slice(safeStart, safeEnd);
  const suffix = text.slice(safeEnd, to);

  return {
    prefix: (from > 0 ? "…" : "") + prefix,
    hit,
    suffix: suffix + (to < text.length ? "…" : ""),
  };
}

export function OnePageViewer({
  onepage,
  initialClaimId,
}: {
  onepage: OnePageDoc;
  initialClaimId: string | null;
}) {
  const [open, setOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<RenderedClaim | null>(null);
  const [sourceLoading, setSourceLoading] = React.useState(false);
  const [sourceError, setSourceError] = React.useState<string | null>(null);
  const [sourceText, setSourceText] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!initialClaimId) return;
    for (const section of onepage.sections) {
      const hit = section.claims.find((c) => c.claim_id === initialClaimId);
      if (hit) {
        setSelected(hit);
        setOpen(true);
        return;
      }
    }
  }, [initialClaimId, onepage.sections]);

  React.useEffect(() => {
    if (!open || !selected) return;
    const controller = new AbortController();
    setSourceLoading(true);
    setSourceError(null);
    setSourceText(null);

    fetch(
      `/api/source?docId=${encodeURIComponent(onepage.doc_id)}&page=${encodeURIComponent(String(selected.page))}`,
      { signal: controller.signal },
    )
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.json())?.error ?? "Failed to load source.");
        return r.json() as Promise<{ normalized_text: string }>;
      })
      .then((data) => setSourceText(data.normalized_text))
      .catch((e) => {
        if (controller.signal.aborted) return;
        setSourceError(e instanceof Error ? e.message : "Failed to load source.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setSourceLoading(false);
      });

    return () => controller.abort();
  }, [onepage.doc_id, open, selected]);

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <div className="text-xs text-zinc-600">
            One page output (PDF auto-scales font/spacing to fit).
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div
          className={cn(
            "mx-auto w-full rounded-xl border border-zinc-200 bg-white p-8 shadow-sm",
            "max-w-[900px]",
          )}
        >
          <div className="text-sm font-semibold tracking-tight">
            {onepage.profession.replaceAll("_", " ")}
          </div>
          <div className="mt-1 text-xs text-zinc-600">
            Generated: {new Date(onepage.created_at).toLocaleString()}
          </div>

          <div className="mt-6 grid gap-5">
            {onepage.sections.map((section) => (
              <section key={section.section_id} className="grid gap-2">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-zinc-600">
                  {section.title}
                </div>
                <ul className="space-y-1.5">
                  {section.claims.map((claim, idx) => (
                    <li key={claim.claim_id} className="flex items-start gap-2 text-sm leading-5">
                      <span className="select-none text-zinc-900">•</span>
                      <span className="flex-1 whitespace-pre-wrap text-zinc-950">
                        {claim.rendered_text}
                      </span>
                      <button
                        type="button"
                        className="shrink-0 select-none align-super text-[10px] text-zinc-700 hover:underline hover:underline-offset-4"
                        onClick={() => {
                          setSelected(claim);
                          setOpen(true);
                        }}
                        aria-label={`View source for claim ${idx + 1}`}
                        title="View source"
                      >
                        [{idx + 1}]
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5 text-sm text-zinc-700 shadow-sm">
          <div className="text-sm font-semibold">Audit</div>
          <div className="mt-1 text-xs text-zinc-600">
            Click a claim to view provenance. (Full source highlighting is wired next.)
          </div>
          <div className="mt-4">
            <div className="text-xs text-zinc-500">Doc</div>
            <div className="font-mono text-xs">{onepage.doc_id}</div>
          </div>
          <div className="mt-3">
            <div className="text-xs text-zinc-500">Claims</div>
            <div className="font-mono text-xs">
              {onepage.sections.reduce((n, s) => n + s.claims.length, 0)}
            </div>
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Provenance</DialogTitle>
            <DialogDescription>
              Click → highlight the exact source span (phrase-level). If evidence is missing, the claim is dropped.
            </DialogDescription>
          </DialogHeader>
          {selected ? (
            <div className="grid gap-4">
              <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm">
                • {selected.rendered_text}
              </div>
              <div className="grid gap-1 text-sm">
                <div>
                  <span className="text-zinc-500">page:</span>{" "}
                  <span className="font-mono">{selected.page}</span>
                </div>
                <div>
                  <span className="text-zinc-500">char:</span>{" "}
                  <span className="font-mono">
                    {selected.char_start}–{selected.char_end}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500">supporting spans:</span>{" "}
                  <span className="font-mono">{selected.supporting_span_ids.length}</span>
                </div>
              </div>

              <div className="grid gap-2">
                <div className="text-xs font-semibold uppercase tracking-wide text-zinc-600">
                  Source excerpt
                </div>
                {sourceLoading ? (
                  <div className="rounded-md border border-zinc-200 bg-white p-3 text-sm text-zinc-600">
                    Loading…
                  </div>
                ) : sourceError ? (
                  <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {sourceError}
                  </div>
                ) : sourceText ? (
                  <div className="rounded-md border border-zinc-200 bg-white p-3 font-mono text-xs leading-5">
                    {(() => {
                      const ex = buildExcerpt(
                        sourceText,
                        selected.char_start,
                        selected.char_end,
                      );
                      return (
                        <span>
                          <span className="text-zinc-500">{ex.prefix}</span>
                          <mark className="rounded bg-yellow-200 px-0.5 text-zinc-950">
                            {ex.hit || "(empty span)"}
                          </mark>
                          <span className="text-zinc-500">{ex.suffix}</span>
                        </span>
                      );
                    })()}
                  </div>
                ) : (
                  <div className="rounded-md border border-zinc-200 bg-white p-3 text-sm text-zinc-600">
                    No source loaded.
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <Button variant="secondary" onClick={() => setOpen(false)}>
                  Close
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

