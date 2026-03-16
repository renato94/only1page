## only1page.app (MVP)

Generate a **single**, **dense**, **profession-specific** one-pager from a PDF, with **clickable provenance** (claim → highlighted source span).

**Hard constraint:** output is exactly **one page**. Overflow is discarded (never rewritten).

## Getting Started

### 1) Configure OpenAI

Create `.env.local` (or export env vars) with:

```bash
OPENAI_API_KEY="YOUR_KEY"
# optional (defaults to gpt-5.2)
OPENAI_MODEL="gpt-5.2"
```

### 2) Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Usage

- Go to `/upload`
- Upload a PDF (MVP: PDF only)
- Click **Generate**
- View at `/view/[docId]`
- Export PDF via **Export PDF**

### Local storage (MVP)

Artifacts are stored on the local filesystem under `data/`:

- `data/uploads/<docId>.pdf`
- `data/docs/<docId>.json` (extracted spans + normalized per-page text)
- `data/onepages/<docId>.json` (final one-page output + provenance bindings)

### Notes

- **No chat UI**
- **No post-generation editing**
- **No multi-page output**

## Development

### Tech

- Next.js (App Router) + TypeScript + Tailwind
- PDF parsing: `pdfjs-dist`
- PDF generation: `@react-pdf/renderer`
- LLM: OpenAI Responses API with Structured Outputs (`text.format: json_schema`)

### Structure

- `src/app/upload` → upload flow
- `src/app/generate` → generation trigger (server actions)
- `src/app/view/[docId]` → one-page viewer + provenance dialog
- `src/lib/pdf` → PDF ingest + PDF export component
- `src/lib/llm` → OpenAI extraction
- `src/lib/compression` → one-page word budget enforcement

