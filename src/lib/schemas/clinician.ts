import type { ProfessionSchema } from "@/lib/schemas/types";

export const clinicianSchema: ProfessionSchema = {
  id: "clinician",
  label: "Clinician",
  sections: [
    {
      section_id: "constraints",
      title: "Constraints",
      priority: 5,
      max_claims: 10,
      include_keywords: ["contraindication", "must", "required", "dose", "mg", "ml", "allergy", "avoid", "monitor"],
    },
    {
      section_id: "inputs_outputs",
      title: "Inputs / Outputs",
      priority: 4,
      max_claims: 10,
      include_keywords: ["symptom", "diagnosis", "assessment", "lab", "imaging", "treatment", "plan", "follow-up"],
    },
    {
      section_id: "purpose",
      title: "Purpose",
      priority: 3,
      max_claims: 6,
      include_keywords: ["chief complaint", "objective", "goal", "reason", "why"],
    },
    {
      section_id: "edge_cases",
      title: "Edge Cases",
      priority: 3,
      max_claims: 8,
      include_keywords: ["adverse", "side effect", "risk", "warning", "caution", "pregnancy", "renal", "hepatic"],
    },
    {
      section_id: "non_goals",
      title: "Non-Goals",
      priority: 2,
      max_claims: 6,
      include_keywords: ["not indicated", "not recommended", "avoid", "excluded", "out of scope"],
    },
    {
      section_id: "open_questions",
      title: "Open Questions",
      priority: 1,
      max_claims: 6,
      include_keywords: ["tbd", "unknown", "unresolved", "?", "consider", "pending"],
    },
  ],
};

