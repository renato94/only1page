import { buildPriorities, type ProfessionSchema } from "@/lib/schemas/types";

export const softwareEngineerSchema: ProfessionSchema = {
  id: "software_engineer",
  label: "Software Engineer",
  sections: [
  {
    section_id: "constraints",
    title: "Constraints",
    priority: 5,
    max_claims: 10,
    include_keywords: [
      "must",
      "shall",
      "required",
      "requirement",
      "constraint",
      "limit",
      "cannot",
      "only",
      "prohibited",
    ],
  },
  {
    section_id: "edge_cases",
    title: "Edge Cases",
    priority: 4,
    max_claims: 8,
    include_keywords: [
      "edge case",
      "error",
      "failure",
      "exception",
      "undefined",
      "null",
      "empty",
      "timeout",
      "retry",
    ],
  },
  {
    section_id: "inputs_outputs",
    title: "Inputs / Outputs",
    priority: 3,
    max_claims: 10,
    include_keywords: [
      "input",
      "output",
      "interface",
      "api",
      "request",
      "response",
      "parameter",
      "returns",
      "payload",
      "format",
    ],
  },
  {
    section_id: "purpose",
    title: "Purpose",
    priority: 2,
    max_claims: 6,
    include_keywords: ["purpose", "goal", "overview", "summary", "introduction", "background"],
  },
  {
    section_id: "non_goals",
    title: "Non-Goals",
    priority: 1,
    max_claims: 6,
    include_keywords: ["non-goal", "non goal", "out of scope", "not supported", "excluded", "won't"],
  },
  {
    section_id: "open_questions",
    title: "Open Questions",
    priority: 1,
    max_claims: 6,
    include_keywords: ["open question", "tbd", "todo", "unknown", "unresolved", "?", "open issues"],
  },
  ],
};

export const softwareEngineerPriorities = buildPriorities(
  softwareEngineerSchema.sections,
);

