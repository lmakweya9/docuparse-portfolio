# DocuParse

Intelligent Document Extraction for Construction Tenders.

A serverless pipeline engineered to ingest complex PDFs, extract Bill of Quantities, and deliver
structured financial data with enterprise-grade reliability.

## Safety disclaimer

**© 2026 DocuParse. Built for portfolio demonstration using synthetic data. Not affiliated with any
commercial entity.**

- All documents, line items, prices, page counts and confidence scores are **synthetic** — generated
  by a mock generator at runtime.
- No real PDFs, no real bills of quantities, no real pricing formulas, and no business logic from
  any existing tender platform are included.
- Branding is intentionally generic. If you reuse this project, keep the footer disclaimer intact.

## What it demonstrates

A production design for turning long, unstructured tender-style documents into structured,
reviewable line items:

```
Browser
  └─> Cloudflare Worker (upload API)      accepts file, returns job id immediately
        └─> Cloudflare Queues             decouples upload from processing
              └─> Consumer Worker         splits pages into token-safe batches (8 pages/batch)
                    └─> Gemini API        structured extraction per batch (strict JSON schema)
                          └─> Supabase    durable state + realtime push to the UI
```

Key ideas:

1. **Scalable ingestion** — documents up to 500+ pages via chunked processing; uploads never
   block, and the queue absorbs spikes as latency, not downtime.
2. **Smart batching** — pages are chunked below the model context limit; each batch is an
   independent unit of work with an idempotency key of `(jobId, batchIndex)`, with automatic retry
   logic.
3. **Resilient processing** — exponential backoff with failure isolation; one bad batch never
   poisons a job, and a dead-letter queue captures final failures for replay.
4. **Real-time UI** — progress and results stream to the client via Supabase Realtime, with an
   80% confidence gate routing low-trust rows to human review.

## Demo mode (what this repo actually runs)

To keep the demo free, self-contained, and safe, the backend is **mocked in the browser**:

| Production piece            | Demo replacement                                        |
| --------------------------- | ------------------------------------------------------- |
| Cloudflare Worker upload    | Drag-and-drop zone reading file name/size only          |
| Cloudflare Queues           | `setTimeout` state machine in `lib/mock-pipeline.ts`    |
| Gemini API extraction       | Synthetic line-item generator in `lib/types.ts`         |
| Supabase Postgres + Realtime| In-memory JSON state per browser session               |

Everything else — the status machine (`queued → processing → review/complete/failed`), batching
progress, retry flow, confidence gating, editable results table, and CSV export — behaves as the
production version would.

## Pages

- `/` — landing page: hero, pipeline principles, call to action
- `/dashboard` — upload zone, queue status, editable results table, CSV export
- `/architecture` — flow diagram, batching strategy, error-handling design, live-vs-stubbed map

## Tech stack

- Next.js (App Router) + TypeScript
- Tailwind CSS + shadcn/ui + Lucide icons
- next-themes dark/light toggle (dark theme: `#0f172a` background, `#38bdf8` accent)
- Mock backend: plain TypeScript module, no server required

## Run locally

```bash
npm install
npm run dev
```

## Future integration TODOs

The codebase contains `TODO` markers at every integration point:

- **Supabase** — replace the in-memory pipeline with a `documents` table; subscribe with
  `supabase.channel('documents').on('postgres_changes', ...)`. The client library
  (`@supabase/supabase-js`) is already installed.
- **Cloudflare Workers + Queues** — replace `pipeline.enqueue()` with a `fetch()` to the Worker
  upload endpoint; keep the same job shape from `lib/types.ts`.
- **Gemini API** — replace the mock generator inside the consumer worker with batched structured-
  output calls against a strict JSON schema.

## License

MIT — reuse freely, keep the disclaimer.
