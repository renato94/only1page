"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Upload, ArrowRight, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type IngestResult =
  | { docId: string; profession: string }
  | { error: string };

type ProfessionOption = { id: string; label: string };

const PROFESSIONS: ProfessionOption[] = [
  { id: "software_engineer", label: "Software Engineer" },
  { id: "product_manager", label: "Product Manager" },
  { id: "project_manager", label: "Project Manager" },
  { id: "ux_designer", label: "UX Designer" },
  { id: "data_analyst", label: "Data Analyst" },
  { id: "financial_analyst", label: "Financial Analyst" },
  { id: "accountant", label: "Accountant" },
  { id: "marketer", label: "Marketer" },
  { id: "sales", label: "Sales" },
  { id: "lawyer", label: "Lawyer" },
  { id: "clinician", label: "Clinician" },
];

export function LandingClient({ className }: { className?: string }) {
  const router = useRouter();
  const fileRef = React.useRef<HTMLInputElement | null>(null);
  const [profession, setProfession] = React.useState<string>("software_engineer");
  const [fileNames, setFileNames] = React.useState<string[]>([]);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const files = Array.from(fileRef.current?.files ?? []);
    if (!files.length) {
      setError("Choose a file to continue.");
      return;
    }
    if (files.length > 5) {
      setError("Max 5 files.");
      return;
    }

    setPending(true);
    try {
      const fd = new FormData();
      for (const f of files) fd.append("file", f);
      fd.append("profession", profession);
      const res = await fetch("/api/ingest", { method: "POST", body: fd });
      const json = (await res.json()) as IngestResult;

      if (!res.ok || "error" in json) {
        setError("error" in json ? json.error : "Upload failed.");
        return;
      }

      router.push(
        `/generate?docId=${encodeURIComponent(json.docId)}&profession=${encodeURIComponent(json.profession)}`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Card className={cn("shadow-[0_12px_40px_-24px_rgba(0,0,0,0.35)]", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-950 text-white">
            <FileText className="h-4 w-4" />
          </span>
          Get your one page
        </CardTitle>
        <CardDescription>
          Up to 5 files (PDF, DOCX, XLSX, CSV). Output is exactly one page. Overflow is discarded (never rewritten).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label>File</Label>
            <input
              ref={fileRef}
              type="file"
              multiple
              accept=".pdf,.docx,.xlsx,.xls,.csv,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
              className="sr-only"
              onChange={(e) => {
                const names = Array.from(e.currentTarget.files ?? []).map((f) => f.name);
                if (names.length > 5) {
                  setError("Max 5 files.");
                  e.currentTarget.value = "";
                  setFileNames([]);
                } else {
                  setFileNames(names);
                }
              }}
            />
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                className="w-full justify-between"
                onClick={() => fileRef.current?.click()}
              >
                <span className="inline-flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  {fileNames.length ? "Change files" : "Choose files"}
                </span>
                <span className="text-xs text-zinc-500">.pdf .docx .xlsx .csv</span>
              </Button>
            </div>
            {fileNames.length ? (
              <div className="text-xs text-zinc-600">
                Selected ({fileNames.length}/5):{" "}
                <span className="font-mono">{fileNames.slice(0, 3).join(", ")}</span>
                {fileNames.length > 3 ? <span>…</span> : null}
              </div>
            ) : null}
          </div>

          <div className="grid gap-2">
            <Label>Profession lens</Label>
            <Select value={profession} onValueChange={setProfession}>
              <SelectTrigger>
                <SelectValue placeholder="Select a profession" />
              </SelectTrigger>
              <SelectContent>
                {PROFESSIONS.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="text-xs text-zinc-600">
              Fixed, code-defined schemas (no freeform prompts).
            </div>
          </div>

          {error ? (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <Button
            type="submit"
            disabled={pending}
            className="bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500"
          >
            {pending ? "Ingesting…" : "Generate one page"}
            <ArrowRight className="h-4 w-4" />
          </Button>

          <div className="text-xs text-zinc-500">
            No chat UI. No editing. If a claim can’t be traced to the source, it’s dropped.
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

