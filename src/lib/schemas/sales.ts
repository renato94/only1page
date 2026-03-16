import type { ProfessionSchema } from "@/lib/schemas/types";

export const salesSchema: ProfessionSchema = {
  id: "sales",
  label: "Sales",
  sections: [
    {
      section_id: "constraints",
      title: "Constraints",
      priority: 5,
      max_claims: 10,
      include_keywords: ["pricing", "discount", "must", "required", "contract", "legal", "SLA", "term", "quota"],
    },
    {
      section_id: "inputs_outputs",
      title: "Inputs / Outputs",
      priority: 4,
      max_claims: 10,
      include_keywords: ["lead", "prospect", "pipeline", "deal", "proposal", "quote", "objection", "ROI", "case study"],
    },
    {
      section_id: "purpose",
      title: "Purpose",
      priority: 3,
      max_claims: 6,
      include_keywords: ["goal", "objective", "value", "why", "outcome", "win"],
    },
    {
      section_id: "edge_cases",
      title: "Risks / Edge Cases",
      priority: 3,
      max_claims: 8,
      include_keywords: ["risk", "blocker", "competition", "churn", "delay", "procurement", "security review"],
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
      include_keywords: ["tbd", "todo", "unknown", "unresolved", "?", "needs confirmation"],
    },
  ],
};

