import type { ProfessionSchema } from "@/lib/schemas/types";

export const projectManagerSchema: ProfessionSchema = {
  id: "project_manager",
  label: "Project Manager",
  sections: [
    {
      section_id: "constraints",
      title: "Constraints",
      priority: 5,
      max_claims: 10,
      include_keywords: ["deadline", "timeline", "milestone", "budget", "resource", "must", "required", "SLA"],
    },
    {
      section_id: "inputs_outputs",
      title: "Inputs / Outputs",
      priority: 4,
      max_claims: 10,
      include_keywords: ["deliverable", "scope", "requirement", "acceptance", "handoff", "output", "artifact", "report"],
    },
    {
      section_id: "purpose",
      title: "Purpose",
      priority: 3,
      max_claims: 6,
      include_keywords: ["objective", "goal", "outcome", "charter", "why"],
    },
    {
      section_id: "edge_cases",
      title: "Risks / Edge Cases",
      priority: 3,
      max_claims: 8,
      include_keywords: ["risk", "issue", "blocker", "dependency", "delay", "mitigation", "escalation", "contingency"],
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
      include_keywords: ["tbd", "todo", "open question", "unresolved", "?", "pending"],
    },
  ],
};

