import type { ProfessionSchema } from "@/lib/schemas/types";

export const dataAnalystSchema: ProfessionSchema = {
  id: "data_analyst",
  label: "Data Analyst",
  sections: [
    {
      section_id: "constraints",
      title: "Constraints",
      priority: 5,
      max_claims: 10,
      include_keywords: ["privacy", "PII", "GDPR", "retention", "must", "required", "availability", "latency", "SLA"],
    },
    {
      section_id: "inputs_outputs",
      title: "Inputs / Outputs",
      priority: 4,
      max_claims: 10,
      include_keywords: ["dataset", "table", "schema", "column", "metric", "dimension", "dashboard", "report", "SQL"],
    },
    {
      section_id: "purpose",
      title: "Purpose",
      priority: 3,
      max_claims: 6,
      include_keywords: ["question", "hypothesis", "goal", "insight", "objective", "why"],
    },
    {
      section_id: "edge_cases",
      title: "Edge Cases",
      priority: 3,
      max_claims: 8,
      include_keywords: ["missing", "null", "outlier", "bias", "sampling", "data quality", "inconsistent", "duplicate"],
    },
    {
      section_id: "non_goals",
      title: "Non-Goals",
      priority: 2,
      max_claims: 6,
      include_keywords: ["out of scope", "non-goal", "excluded", "won't", "not included"],
    },
    {
      section_id: "open_questions",
      title: "Open Questions",
      priority: 1,
      max_claims: 6,
      include_keywords: ["tbd", "todo", "unknown", "unresolved", "?", "needs validation"],
    },
  ],
};

