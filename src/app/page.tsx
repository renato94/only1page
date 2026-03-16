import Link from "next/link";
import { ArrowRight, Check, FileText, ShieldCheck, Sparkles } from "lucide-react";

import { LandingClient } from "@/components/landing-client";

export default function Home() {
  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-50 via-white to-violet-50">
      <header className="border-b border-zinc-200/70 bg-white/70 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-950 text-white shadow-sm">
              <FileText className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold tracking-tight">only1page.app</div>
              <div className="truncate text-xs text-zinc-600">
                Enforced cognitive compression with auditability.
              </div>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm text-zinc-700 md:flex">
            <a className="hover:text-zinc-950" href="#how-it-works">
              How it works
            </a>
            <a className="hover:text-zinc-950" href="#schemas">
              Schemas
            </a>
            <a className="hover:text-zinc-950" href="#principles">
              Principles
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/upload"
              className="rounded-md px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-white hover:text-zinc-950"
            >
              Login
            </Link>
            <Link
              href="/upload"
              className="inline-flex h-10 items-center justify-center rounded-md bg-linear-to-r from-indigo-600 to-violet-600 px-4 text-sm font-medium text-white shadow-sm hover:from-indigo-500 hover:to-violet-500"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-6 py-14">
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <div className="pt-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs text-zinc-700">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              One page. Bullet-only. Provenance-linked.
            </div>
            <h1 className="mt-6 text-balance text-5xl font-semibold leading-[1.05] tracking-tight text-zinc-950">
              Turn up to 5 files into a decision‑grade one‑pager.
            </h1>
            <p className="mt-5 max-w-xl text-pretty text-base leading-7 text-zinc-700">
              only1page enforces an absolute one‑page budget and a profession‑specific schema.
              Every claim is traceable to the exact source span. If evidence is missing, the
              claim is dropped.
            </p>
            <div className="mt-4 text-sm text-zinc-600">
              Supports: PDF, DOCX, XLSX/XLS, CSV (max 5 files).
            </div>

            <div className="mt-6 grid gap-3 text-sm text-zinc-700">
              <div className="flex items-start gap-2">
                <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <div>
                  <span className="font-medium text-zinc-950">Hard constraint:</span>{" "}
                  output is exactly one page; overflow is discarded (never rewritten).
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <div>
                  <span className="font-medium text-zinc-950">Schema‑enforced:</span>{" "}
                  fixed, code-defined sections (no prompt soup).
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <div>
                  <span className="font-medium text-zinc-950">Auditable:</span>{" "}
                  click a bullet → view the exact supporting span.
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/upload"
                className="inline-flex h-11 items-center justify-center rounded-md bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800"
              >
                Open app <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <a
                href="#get-started"
                className="inline-flex h-11 items-center justify-center rounded-md border border-zinc-200 bg-white px-5 text-sm font-medium text-zinc-950 hover:bg-zinc-50"
              >
                Get started here
              </a>
            </div>
          </div>

          <div className="grid gap-6" id="get-started">
            <LandingClient />
            <PreviewPanel />
          </div>
        </div>

        <section id="how-it-works" className="mt-18 scroll-mt-24">
          <div className="grid gap-6 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-zinc-950">How it works</div>
                <div className="text-sm text-zinc-600">
                  A pipeline designed for density, constraints, and provenance.
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                <div className="text-xs font-semibold uppercase tracking-wide text-zinc-600">
                  1) Ingest
                </div>
                <div className="mt-2 text-sm text-zinc-700">
                  Extract per‑page spans and normalized text from your files.
                </div>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                <div className="text-xs font-semibold uppercase tracking-wide text-zinc-600">
                  2) Generate
                </div>
                <div className="mt-2 text-sm text-zinc-700">
                  One call per section, schema‑validated output, deterministic settings.
                </div>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                <div className="text-xs font-semibold uppercase tracking-wide text-zinc-600">
                  3) Audit
                </div>
                <div className="mt-2 text-sm text-zinc-700">
                  Click any claim to view the exact supporting span in the source.
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="schemas" className="mt-8 scroll-mt-24">
          <div className="grid gap-6 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
            <div className="text-sm font-semibold text-zinc-950">Schemas</div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                <div className="text-sm font-medium text-zinc-950">Profession-lensed sections</div>
                <div className="mt-2 text-sm text-zinc-700">
                  Fixed, code-defined schemas keep outputs consistent across documents.
                </div>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                <div className="text-sm font-medium text-zinc-950">No freeform prompts</div>
                <div className="mt-2 text-sm text-zinc-700">
                  The model fills a schema; it doesn’t invent a format.
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="principles" className="mt-8 scroll-mt-24">
          <div className="grid gap-6 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
            <div className="text-sm font-semibold text-zinc-950">Trust principles</div>
            <div className="grid gap-3 text-sm text-zinc-700">
              <div className="flex items-start gap-2">
                <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-zinc-950 text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <div>Every claim traceable; missing source → claim dropped.</div>
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-zinc-950 text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <div>No chat interface; no post-generation editing; no multi-page output.</div>
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-zinc-950 text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <div>If it’s readable without effort, it’s too verbose.</div>
              </div>
            </div>
          </div>
        </section>

        <footer className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-zinc-200/70 pt-8 text-xs text-zinc-600 md:flex-row">
          <div>© {new Date().getFullYear()} only1page.app</div>
          <div className="flex items-center gap-4">
            <Link className="hover:text-zinc-950" href="/upload">
              Open app
            </Link>
            <Link className="hover:text-zinc-950" href="/upload">
              Upload
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}

function PreviewPanel() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-zinc-200 bg-white/70 px-5 py-3">
        <div className="text-sm font-semibold text-zinc-950">Preview</div>
        <div className="text-xs text-zinc-600">One page · Bullet-only · Provenance</div>
      </div>
      <div className="grid gap-6 p-5 lg:grid-cols-[1fr_220px]">
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
          <div className="text-xs font-semibold uppercase tracking-wide text-zinc-600">
            Software Engineer
          </div>
          <div className="mt-3 grid gap-4">
            {[
              ["Purpose", ["Ship reliable systems fast.", "Reduce on-call toil with guardrails."]],
              ["Constraints", ["One page only; overflow dropped.", "Every claim must cite a source span."]],
              ["Open questions", ["What’s the minimum evidence for each bullet?", "Which schema fits this doc best?"]],
            ].map(([title, bullets]) => (
              <div key={String(title)} className="grid gap-2">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-zinc-600">
                  {String(title)}
                </div>
                <ul className="space-y-1.5 text-sm text-zinc-800">
                  {(bullets as string[]).map((b, i) => (
                    <li key={b} className="leading-5">
                      <span>{"• "}</span>
                      {b}{" "}
                      <span className="align-super text-[10px] text-zinc-500">[{i + 1}]</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 text-sm text-zinc-700">
          <div className="text-sm font-semibold text-zinc-950">Audit</div>
          <div className="mt-1 text-xs text-zinc-600">
            Click any bullet to view the exact supporting span.
          </div>
          <div className="mt-4 grid gap-3">
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
              <div className="text-xs text-zinc-500">Doc</div>
              <div className="mt-1 font-mono text-[11px] text-zinc-800">fXMRTNKs1p</div>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
              <div className="text-xs text-zinc-500">Claims</div>
              <div className="mt-1 font-mono text-[11px] text-zinc-800">12</div>
            </div>
            <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-3">
              <div className="text-xs font-semibold text-indigo-900">Provenance</div>
              <div className="mt-1 text-xs text-indigo-900/80">
                Evidence missing → claim dropped.
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-linear-to-br from-indigo-200/70 to-violet-200/70 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-28 h-72 w-72 rounded-full bg-linear-to-br from-violet-200/60 to-indigo-200/60 blur-2xl" />
    </div>
  );
}
