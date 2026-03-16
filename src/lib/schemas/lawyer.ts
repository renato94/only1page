import type { ProfessionSchema } from "@/lib/schemas/types";

export const lawyerSchema: ProfessionSchema = {
  id: "lawyer",
  label: "Lawyer",
  sections: [
    {
      section_id: "constraints",
      title: "Constraints",
      priority: 5,
      max_claims: 10,
      include_keywords: ["shall", "must", "required", "prohibited", "liability", "indemnity", "confidential", "warranty", "term"],
    },
    {
      section_id: "inputs_outputs",
      title: "Inputs / Outputs",
      priority: 4,
      max_claims: 10,
      include_keywords: ["party", "agreement", "clause", "notice", "governing law", "jurisdiction", "deliverable", "obligation"],
    },
    {
      section_id: "purpose",
      title: "Purpose",
      priority: 3,
      max_claims: 6,
      include_keywords: ["purpose", "whereas", "objective", "intent", "scope", "why"],
    },
    {
      section_id: "edge_cases",
      title: "Edge Cases",
      priority: 3,
      max_claims: 8,
      include_keywords: ["exception", "termination", "breach", "remedy", "dispute", "force majeure", "survival"],
    },
    {
      section_id: "non_goals",
      title: "Non-Goals",
      priority: 2,
      max_claims: 6,
      include_keywords: ["notwithstanding", "excluded", "out of scope", "non-goal", "won't"],
    },
    {
      section_id: "open_questions",
      title: "Open Questions",
      priority: 1,
      max_claims: 6,
      include_keywords: ["tbd", "open issue", "unresolved", "?", "pending", "to be agreed"],
    },
  ],
};

