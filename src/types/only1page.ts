export type ProfessionId =
  | "software_engineer"
  | "product_manager"
  | "project_manager"
  | "ux_designer"
  | "data_analyst"
  | "financial_analyst"
  | "accountant"
  | "marketer"
  | "sales"
  | "lawyer"
  | "clinician";

export type SchemaSectionId =
  | "purpose"
  | "inputs_outputs"
  | "constraints"
  | "edge_cases"
  | "non_goals"
  | "open_questions";

// Allow the generator to add content-driven sections without being limited
// to a fixed profession schema. Custom sections must be prefixed to keep IDs tidy.
export type SectionId = SchemaSectionId | `custom_${string}`;

export type Span = {
  span_id: string;
  page: number; // 1-indexed
  text: string;
  char_start: number; // within the page's normalized text
  char_end: number; // exclusive
};

export type IngestedDoc = {
  doc_id: string;
  original_filename: string;
  created_at: string;
  source_file_path: string;
  page_count: number;
  pages: Array<{
    page: number; // 1-indexed
    normalized_text: string;
    spans: Span[];
  }>;
};

export type Claim = {
  claim_id: string;
  section_id: SectionId;
  text: string; // bullet-ready claim text (no prose)
  supporting_span_ids: string[];
};

export type RenderedClaim = {
  claim_id: string;
  section_id: SectionId;
  rendered_text: string;
  source_file: string;
  page: number;
  char_start: number;
  char_end: number;
  supporting_span_ids: string[];
};

export type OnePageDoc = {
  doc_id: string;
  profession: ProfessionId;
  created_at: string;
  word_budget: number;
  sections: Array<{
    section_id: SectionId;
    title: string;
    claims: RenderedClaim[];
  }>;
};

