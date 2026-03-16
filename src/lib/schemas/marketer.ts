import type { ProfessionSchema } from "@/lib/schemas/types";

export const marketerSchema: ProfessionSchema = {
  id: "marketer",
  label: "Marketer",
  sections: [
    {
      section_id: "constraints",
      title: "Constraints",
      priority: 5,
      max_claims: 10,
      include_keywords: ["brand", "guideline", "compliance", "must", "required", "budget", "deadline", "channel"],
    },
    {
      section_id: "inputs_outputs",
      title: "Inputs / Outputs",
      priority: 4,
      max_claims: 10,
      include_keywords: ["campaign", "creative", "copy", "audience", "segment", "CTA", "landing", "email", "ad"],
    },
    {
      section_id: "purpose",
      title: "Purpose",
      priority: 3,
      max_claims: 6,
      include_keywords: ["goal", "objective", "positioning", "message", "why", "outcome"],
    },
    {
      section_id: "edge_cases",
      title: "Risks / Edge Cases",
      priority: 3,
      max_claims: 8,
      include_keywords: ["risk", "drop", "deliverability", "policy", "rejection", "fatigue", "seasonality"],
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
      include_keywords: ["tbd", "todo", "unknown", "unresolved", "?", "needs testing"],
    },
  ],
};

