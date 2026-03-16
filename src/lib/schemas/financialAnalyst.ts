import type { ProfessionSchema } from "@/lib/schemas/types";

export const financialAnalystSchema: ProfessionSchema = {
  id: "financial_analyst",
  label: "Financial Analyst",
  sections: [
    {
      section_id: "constraints",
      title: "Constraints",
      priority: 5,
      max_claims: 10,
      include_keywords: ["assumption", "must", "required", "GAAP", "IFRS", "compliance", "covenant", "limit"],
    },
    {
      section_id: "inputs_outputs",
      title: "Inputs / Outputs",
      priority: 4,
      max_claims: 10,
      include_keywords: ["revenue", "cost", "margin", "EBITDA", "cash flow", "forecast", "model", "scenario", "KPI"],
    },
    {
      section_id: "purpose",
      title: "Purpose",
      priority: 3,
      max_claims: 6,
      include_keywords: ["objective", "recommendation", "valuation", "investment", "decision", "why"],
    },
    {
      section_id: "edge_cases",
      title: "Risks / Edge Cases",
      priority: 3,
      max_claims: 8,
      include_keywords: ["risk", "sensitivity", "volatility", "downside", "liquidity", "stress", "uncertainty"],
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

