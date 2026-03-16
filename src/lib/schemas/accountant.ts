import type { ProfessionSchema } from "@/lib/schemas/types";

export const accountantSchema: ProfessionSchema = {
  id: "accountant",
  label: "Accountant",
  sections: [
    {
      section_id: "constraints",
      title: "Constraints",
      priority: 5,
      max_claims: 10,
      include_keywords: ["GAAP", "IFRS", "audit", "compliance", "must", "required", "policy", "control"],
    },
    {
      section_id: "inputs_outputs",
      title: "Inputs / Outputs",
      priority: 4,
      max_claims: 10,
      include_keywords: ["invoice", "receipt", "ledger", "journal", "entry", "reconciliation", "statement", "tax"],
    },
    {
      section_id: "purpose",
      title: "Purpose",
      priority: 3,
      max_claims: 6,
      include_keywords: ["objective", "reporting", "close", "why", "goal"],
    },
    {
      section_id: "edge_cases",
      title: "Edge Cases",
      priority: 3,
      max_claims: 8,
      include_keywords: ["exception", "variance", "adjustment", "error", "missing", "late", "reversal"],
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
      include_keywords: ["tbd", "todo", "unknown", "unresolved", "?", "needs clarification"],
    },
  ],
};

