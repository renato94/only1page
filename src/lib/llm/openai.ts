import OpenAI from "openai";
import { z } from "zod";

import type { Claim, SectionId, Span } from "@/types/only1page";

const ClaimSchema = z.object({
  claim_id: z.string().min(1),
  text: z.string().min(1),
  supporting_span_ids: z.array(z.string().min(1)).min(1),
});

const SectionOutputSchema = z.object({
  claims: z.array(ClaimSchema),
});

export type ExtractSectionInput = {
  section_id: SectionId;
  section_title: string;
  spans: Span[];
  max_claims: number;
};

function getClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing OPENAI_API_KEY in environment.");
  }
  return new OpenAI({ apiKey });
}

export async function extractClaimsForSection(
  input: ExtractSectionInput,
): Promise<Array<Omit<Claim, "section_id">>> {
  const client = getClient();
  const model = process.env.OPENAI_MODEL ?? "gpt-5.2";

  const spanIndex = input.spans.map((s) => ({
    span_id: s.span_id,
    page: s.page,
    text: s.text,
  }));

  const system = [
    `Synthesize decision-grade bullet claims for the "${input.section_title}" section.`,
    "",
    "Rules (non-negotiable):",
    "- Bullet-ready claims only. No prose.",
    "- Keep each claim concise (ideally <= 20 words; aim for ~1 line).",
    "- Add value: synthesize + infer the 'so what' (without making up facts).",
    "- Do NOT quote spans verbatim. Use your own words unless an exact term/number/unit is critical.",
    "- Avoid copying long phrases: do not copy more than 8 consecutive words from any span.",
    "- Every claim MUST cite 1+ supporting_span_ids from the provided spans. If you can't cite, drop the claim.",
    "- Preserve numbers, units, constraints, and exact terms where accuracy matters.",
    `- Maximum claims: ${input.max_claims}.`,
  ].join("\n");

  const user = [
    "Spans (the only allowed evidence):",
    JSON.stringify(spanIndex),
  ].join("\n");

  const response = await client.responses.create({
    model,
    input: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    temperature: 0.2,
    text: {
      format: {
        type: "json_schema",
        name: "section_claims",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            claims: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  claim_id: { type: "string" },
                  text: { type: "string" },
                  supporting_span_ids: { type: "array", items: { type: "string" } },
                },
                required: ["claim_id", "text", "supporting_span_ids"],
              },
            },
          },
          required: ["claims"],
        },
      },
    },
  });

  const raw = response.output_text?.trim() ?? "";
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // If the model refused, the output won't be JSON; treat as no claims.
    return [];
  }

  const validated = SectionOutputSchema.parse(parsed);

  const allowed = new Set(input.spans.map((s) => s.span_id));
  const cleaned = validated.claims
    .map((c) => ({
      claim_id: c.claim_id,
      text: c.text.trim(),
      supporting_span_ids: [...new Set(c.supporting_span_ids)].filter((id) =>
        allowed.has(id),
      ),
    }))
    .filter((c) => c.text && c.supporting_span_ids.length > 0);

  return cleaned;
}

const BaseSectionIdSchema = z.enum([
  "purpose",
  "inputs_outputs",
  "constraints",
  "edge_cases",
  "non_goals",
  "open_questions",
]);

const SectionIdSchema = z.union([
  BaseSectionIdSchema,
  z.string().regex(/^custom_[a-z0-9_]{1,40}$/),
]);

const FileAnalysisSchema = z.object({
  file_name: z.string().min(1),
  doc_type: z.string().min(1),
  summary: z.string().min(1),
  key_entities: z.array(z.string().min(1)).max(12).default([]),
  key_terms: z.array(z.string().min(1)).max(18).default([]),
  reliability_notes: z.array(z.string().min(1)).max(8).default([]),
  relevance_to_set: z.enum(["high", "medium", "low"]),
});

const CorpusAnalysisSchema = z.object({
  intent_hypothesis: z.string().min(1),
  how_docs_fit_together: z.string().min(1),
  conflicts_or_mismatches: z.array(z.string().min(1)).max(10).default([]),
  missing_info: z.array(z.string().min(1)).max(10).default([]),
  recommended_focus: z.array(z.string().min(1)).max(10).default([]),
});

const AnalysisOutputSchema = z.object({
  files: z.array(FileAnalysisSchema).min(1),
  corpus: CorpusAnalysisSchema,
});

export type AnalyzeDocsInput = {
  profession_label: string;
  files: Array<{
    file_name: string;
    spans: Array<{ span_id: string; page: number; text: string }>;
  }>;
};

export type AnalyzeDocsOutput = z.infer<typeof AnalysisOutputSchema>;

export async function analyzeUploadedDocs(
  input: AnalyzeDocsInput,
): Promise<AnalyzeDocsOutput> {
  const client = getClient();
  const model = process.env.OPENAI_MODEL ?? "gpt-5.2";

  const system = [
    "You analyze multiple uploaded documents and explain what they are and how they fit together.",
    "",
    "Rules (non-negotiable):",
    "- Use the spans as evidence (they are partial extracts, not necessarily complete).",
    "- Do NOT quote spans verbatim unless a short exact title/term is necessary.",
    "- Be concrete: identify doc types, likely purpose, and how each doc contributes.",
    "- If a doc seems irrelevant or contradictory to the others, say so explicitly.",
    "- Keep everything concise: this analysis will guide a one-page synthesized output.",
  ].join("\n");

  const user = JSON.stringify(
    {
      profession_label: input.profession_label,
      files: input.files,
    },
    null,
    2,
  );

  const response = await client.responses.create({
    model,
    input: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    temperature: 0.2,
    text: {
      format: {
        type: "json_schema",
        name: "doc_analysis",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            files: {
              type: "array",
              minItems: 1,
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  file_name: { type: "string" },
                  doc_type: { type: "string" },
                  summary: { type: "string" },
                  key_entities: { type: "array", items: { type: "string" } },
                  key_terms: { type: "array", items: { type: "string" } },
                  reliability_notes: { type: "array", items: { type: "string" } },
                  relevance_to_set: { type: "string", enum: ["high", "medium", "low"] },
                },
                required: ["file_name", "doc_type", "summary", "relevance_to_set"],
              },
            },
            corpus: {
              type: "object",
              additionalProperties: false,
              properties: {
                intent_hypothesis: { type: "string" },
                how_docs_fit_together: { type: "string" },
                conflicts_or_mismatches: { type: "array", items: { type: "string" } },
                missing_info: { type: "array", items: { type: "string" } },
                recommended_focus: { type: "array", items: { type: "string" } },
              },
              required: ["intent_hypothesis", "how_docs_fit_together"],
            },
          },
          required: ["files", "corpus"],
        },
      },
    },
  });

  const raw = response.output_text?.trim() ?? "";
  const parsed = JSON.parse(raw) as unknown;
  return AnalysisOutputSchema.parse(parsed);
}

const PlannedSectionSchema = z.object({
  section_id: SectionIdSchema,
  title: z.string().min(1),
  priority: z.number().int().min(0).max(10),
  max_claims: z.number().int().min(2).max(12),
  retrieval_keywords: z.array(z.string().min(1)).min(3).max(30),
});

const PlanSectionsOutputSchema = z.object({
  sections: z.array(PlannedSectionSchema).min(3).max(8),
});

export type PlanSectionsInput = {
  profession_label: string;
  analysis: AnalyzeDocsOutput;
};

export type PlannedSection = z.infer<typeof PlannedSectionSchema>;

export async function planSectionsFromAnalysis(
  input: PlanSectionsInput,
): Promise<PlannedSection[]> {
  const client = getClient();
  const model = process.env.OPENAI_MODEL ?? "gpt-5.2";

  const system = [
    "Plan the best one-page structure for the user based on document analysis.",
    "",
    "Rules (non-negotiable):",
    "- The goal is a one-page, value-add synthesis for the target role (profession_label).",
    "- Choose 3–8 sections max. Prefer fewer, higher-signal sections.",
    "- You may use base section ids (purpose, inputs_outputs, constraints, edge_cases, non_goals, open_questions)",
    "  AND/OR custom ids prefixed with custom_.",
    "- Each section must include retrieval_keywords to help retrieve evidence spans.",
    "- Keep titles short and action-oriented.",
  ].join("\n");

  const user = JSON.stringify(input, null, 2);

  const response = await client.responses.create({
    model,
    input: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    temperature: 0.2,
    text: {
      format: {
        type: "json_schema",
        name: "onepage_plan",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            sections: {
              type: "array",
              minItems: 3,
              maxItems: 8,
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  section_id: {
                    type: "string",
                    pattern:
                      "^(purpose|inputs_outputs|constraints|edge_cases|non_goals|open_questions|custom_[a-z0-9_]{1,40})$",
                  },
                  title: { type: "string" },
                  priority: { type: "integer", minimum: 0, maximum: 10 },
                  max_claims: { type: "integer", minimum: 2, maximum: 12 },
                  retrieval_keywords: {
                    type: "array",
                    minItems: 3,
                    maxItems: 30,
                    items: { type: "string" },
                  },
                },
                required: ["section_id", "title", "priority", "max_claims", "retrieval_keywords"],
              },
            },
          },
          required: ["sections"],
        },
      },
    },
  });

  const raw = response.output_text?.trim() ?? "";
  const parsed = JSON.parse(raw) as unknown;
  const validated = PlanSectionsOutputSchema.parse(parsed);
  return validated.sections;
}

