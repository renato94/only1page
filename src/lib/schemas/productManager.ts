import type { ProfessionSchema } from "@/lib/schemas/types";

export const productManagerSchema: ProfessionSchema = {
  id: "product_manager",
  label: "Product Manager",
  sections: [
    {
      section_id: "constraints",
      title: "Constraints",
      priority: 5,
      max_claims: 10,
      include_keywords: ["must", "required", "cannot", "only", "compliance", "privacy", "deadline", "budget", "SLA"],
    },
    {
      section_id: "inputs_outputs",
      title: "Inputs / Outputs",
      priority: 4,
      max_claims: 10,
      include_keywords: ["input", "output", "user", "persona", "stakeholder", "scope", "deliverable", "acceptance", "metric", "KPI"],
    },
    {
      section_id: "purpose",
      title: "Purpose",
      priority: 3,
      max_claims: 6,
      include_keywords: ["goal", "objective", "problem", "why", "value", "outcome", "success"],
    },
    {
      section_id: "edge_cases",
      title: "Edge Cases",
      priority: 3,
      max_claims: 8,
      include_keywords: ["risk", "failure", "trade-off", "exception", "corner case", "dependency", "blocking", "fallback"],
    },
    {
      section_id: "non_goals",
      title: "Non-Goals",
      priority: 2,
      max_claims: 6,
      include_keywords: ["non-goal", "out of scope", "not included", "won't", "excluded"],
    },
    {
      section_id: "open_questions",
      title: "Open Questions",
      priority: 1,
      max_claims: 6,
      include_keywords: ["open question", "tbd", "todo", "unresolved", "unknown", "?", "decision"],
    },
  ],
};

