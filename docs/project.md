# only1page.app — Product & Build Specification

## Product Definition
**only1page.app** generates a single, dense, profession-specific page from an input document.  
Hard constraint: output is exactly one page. Overflow is discarded.

The output is **decision-grade**, **profession-lensed**, and **traceable to source**.

---

## Core Inputs
1. Source document  
   - PDF (MVP)
2. Target profession  
   - Fixed, predefined schemas
3. Generation mode  
   - Default: dense, bullet-only

---

## Core Outputs
- One-page document (PDF + web view)
- Bullet-only structure
- Clickable phrase-level backlinks to source text

---

## Non-Goals (Explicit)
- No chat interface
- No editing after generation
- No multi-page output
- No collaboration
- No rewriting / tone control
- No summaries without schema

---

## Tech Stack
- Framework: **Next.js (App Router)**
- Language: **TypeScript**
- Styling: **Tailwind CSS**
- UI components: **shadcn/ui** (Radix primitives + Tailwind)
- PDF parsing: `pdfjs-dist`
- PDF generation: `@react-pdf/renderer`
- LLM: **OpenAI API**
- State: server actions + local persistence
- Storage (MVP): local filesystem or IndexedDB

---

## High-Level Architecture

### Frontend
- Upload page
- Profession selector
- Generate button
- OnePage viewer
- Click-to-source navigation

### Backend (Next.js Server Actions)
- Document ingestion
- Text normalization
- Chunking + span indexing
- LLM calls
- Claim-to-source binding
- Layout enforcement
- PDF export

---

## Core Pipeline

### 1. Ingest
- Accept PDF
- Extract:
  - page number
  - text
  - character offsets

Store as ordered spans:

{
span_id,
page,
text,
char_start,
char_end
}

---

### 2. Normalize
- Remove headers/footers
- Flatten tables into text
- Preserve numbers, units, references

---

### 3. Profession Schema Enforcement
Schemas are **code-defined**, not freeform prompts.

Example (Software Engineer):

Sections:
	•	Purpose
	•	Inputs / Outputs
	•	Constraints
	•	Edge Cases
	•	Non-Goals
	•	Open Questions

Priority:
Constraints > Edge Cases > Inputs > Purpose

Each section has:
- max token budget
- extraction rules
- exclusion rules

---

### 4. LLM Extraction (OpenAI)
Use structured outputs.

For each section:
- Input: relevant spans only
- Output:
{
claim_id,
text,
supporting_span_ids[]
}

No prose. Bullet-ready claims only.

---

### 5. Compression Gate
Global word budget = one page.

If overflow:
- Drop lowest-priority claims
- Never rewrite to fit
- Never shrink font below minimum

One-page constraint is absolute.

---

### 6. Provenance Binding
Each rendered claim stores:
{
claim_id,
rendered_text,
source_file,
page,
char_start,
char_end
}

Supports:
- click → highlight source
- audit view

---

### 7. Rendering

#### Web View
- Fixed-width page
- Bullet hierarchy only
- Hover or click markers for provenance

#### PDF
- One page only
- Clickable links to source references
- Optional appendix disabled in MVP

---

## OpenAI Usage Rules
- No chat completions
- No iterative prompting
- Deterministic temperature (≤0.3)
- One call per section max
- Schema-validated responses only

---

## MVP Scope (Frozen)
- PDF input only
- One profession schema
- One layout
- Local-only storage
- English only

---

## Monetization Hooks (Not Implemented Yet)
- Provenance enabled only for paid
- Watermark on free exports
- Batch processing locked

---

## Trust Principles
- Every claim traceable
- No hallucinated facts
- If source missing → claim dropped
- Ambiguity explicitly labeled

---

## Kill Conditions
If users request:
- editing
- multiple pages
- chat refinement
- collaborative docs

The product is drifting.

---

## Positioning (Internal)
only1page.app is not a summary tool.  
It is enforced cognitive compression with auditability.

---

## Repository Structure (Suggested)
/app
/upload
/generate
/view
/lib
pdf/
schemas/
llm/
compression/
provenance/
/components
/components/ui
/types
---

## Final Constraint
If the output is readable without effort, it is too verbose.
