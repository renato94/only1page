"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

export function UploadClient() {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [profession, setProfession] = React.useState<string>("software_engineer");
  const [fileCount, setFileCount] = React.useState<number>(0);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);

    try {
      const form = e.currentTarget;
      const fd = new FormData(form);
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
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Upload</CardTitle>
          <CardDescription>
            Up to 5 files (PDF, DOCX, XLSX, CSV). Output is exactly one page (auto-fits by tightening content).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="file">File</Label>
              <Input
                id="file"
                name="file"
                type="file"
                multiple
                accept=".pdf,.docx,.xlsx,.xls,.csv,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
                required
                onChange={(e) => {
                  const n = e.currentTarget.files?.length ?? 0;
                  if (n > 5) {
                    setError("Max 5 files.");
                    e.currentTarget.value = "";
                    setFileCount(0);
                  } else {
                    setFileCount(n);
                  }
                }}
              />
              <div className="text-xs text-zinc-600">
                {fileCount ? `${fileCount} file${fileCount === 1 ? "" : "s"} selected` : "Max 5 files."}
              </div>
            </div>

            <div className="grid gap-2">
              <Label>Profession</Label>
              <input type="hidden" name="profession" value={profession} />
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
                The role guides the synthesis, but sections adapt to your documents.
              </div>
            </div>

            {error ? (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <Button type="submit" disabled={pending}>
              {pending ? "Ingesting…" : "Continue"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>What you get</CardTitle>
          <CardDescription>Decision-grade bullets with provenance.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-zinc-700">
          <ul className="list-disc space-y-2 pl-5">
            <li>Bullet-only, schema-enforced sections.</li>
            <li>Each claim is traceable to source spans.</li>
            <li>Absolute one-page constraint (fits by concise bullets + auto-scaled PDF typography).</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

