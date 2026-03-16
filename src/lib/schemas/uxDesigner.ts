import type { ProfessionSchema } from "@/lib/schemas/types";

export const uxDesignerSchema: ProfessionSchema = {
  id: "ux_designer",
  label: "UX Designer",
  sections: [
    {
      section_id: "constraints",
      title: "Constraints",
      priority: 5,
      max_claims: 10,
      include_keywords: ["accessibility", "WCAG", "must", "required", "brand", "platform", "mobile", "desktop", "performance"],
    },
    {
      section_id: "inputs_outputs",
      title: "Inputs / Outputs",
      priority: 4,
      max_claims: 10,
      include_keywords: ["wireframe", "mockup", "prototype", "flow", "journey", "persona", "research", "handoff", "spec"],
    },
    {
      section_id: "purpose",
      title: "Purpose",
      priority: 3,
      max_claims: 6,
      include_keywords: ["user need", "problem", "goal", "outcome", "why"],
    },
    {
      section_id: "edge_cases",
      title: "Edge Cases",
      priority: 3,
      max_claims: 8,
      include_keywords: ["error", "empty state", "loading", "offline", "permission", "edge case", "fallback"],
    },
    {
      section_id: "non_goals",
      title: "Non-Goals",
      priority: 2,
      max_claims: 6,
      include_keywords: ["out of scope", "non-goal", "excluded", "won't", "not supported"],
    },
    {
      section_id: "open_questions",
      title: "Open Questions",
      priority: 1,
      max_claims: 6,
      include_keywords: ["tbd", "todo", "open question", "unknown", "unresolved", "?", "needs research"],
    },
  ],
};

