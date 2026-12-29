# Project memory

## Product intent & audience

- Project: **DocuParse** (rebranded from "OpenTender-AI Demo") — a portfolio demo showcasing serverless AI document-processing architecture for construction tenders; not a production platform.
- Audience: prospective employers/clients reviewing the developer's portfolio; must read as production-quality UI while being fully mocked.
- Pages: Landing (hero, feature cards, CTA to dashboard), `/dashboard` (drag-and-drop upload, status indicator, editable results table, CSV export), `/architecture` (Cloudflare Workers → Queues → Gemini API → Supabase diagram, batching + error-handling explanation).
- Built on the Next.js App Router template per `.bolt/prompt` (Tailwind, shadcn/ui, Lucide icons, JSX).

## Brand personality & voice

- Technical, credible, portfolio-polished; demonstrates real architectural understanding without claiming a real product.
- "DocuParse" is the sole brand name; the "DEMO" header badge was removed. Avoid the words "simulated", "mock", or "demo" in visitor-facing copy — the portfolio-demonstration framing lives only in the footer disclaimer.
- Footer disclaimer on every page: "© 2026 DocuParse. Built for portfolio demonstration using synthetic data. Not affiliated with any commercial entity." — styled subtly (muted gray, not warning-amber).
- All data synthetic; no real PDFs, BOQs, or pricing formulas.

## Visual design & UX direction

- Dark mode theme confirmed and locked: `#0f172a` background, `#38bdf8` (sky blue) accent; light theme counterpart with header toggle.
- Hero copy: headline "Intelligent Document Extraction for Construction Tenders"; subheadline describes a serverless pipeline ingesting complex PDFs, extracting Bill of Quantities, delivering structured financial data "with enterprise-grade reliability".
- Feature cards framed as capabilities, not demo constraints: **Scalable Ingestion** (500+ pages via chunked processing), **Smart Batching** (token-optimized extraction with automatic retry logic), **Resilient Processing** (exponential backoff with failure isolation).
- Dashboard UX: drop zone, queue-status indicator, per-job progress bars, inline-editable results table, low-confidence (<80%) rows flagged, per-job CSV export, retry on failed jobs.
- Architecture page: flow diagram plus batching, error handling (retries, failure isolation, dead-letter queue), and a "real vs. mocked" comparison card.
- shadcn/ui components (incl. Radix Progress) and Lucide icons throughout; "Made in Bolt" badge is platform-added, not removable in code.

## Decisions, constraints & rationale

- Backend mocked in-browser: simulated Worker + Queue pipeline using `setTimeout`; job lifecycle queued → processing → complete / needs-review / occasional intentional failure (so retry flow is demonstrable). Internal mock terminology stays in code, just not in UI copy.
- Database mock: local JSON/React state; Supabase integration left ready but commented out (free tier) with TODO markers at each swap-in point; Cloudflare integration points similarly TODO-marked.
- Past build issue: minifier corrupted a chunk containing Radix Progress; resolved via cache clear + build config adjustment — watch Progress-related builds.
- README updated to DocuParse branding with architecture explanation, real-vs-mock table, and disclaimer; repo export-ready for GitHub.

## Open questions & assumptions

- Confidence threshold (80%) and intentional-failure rate are arbitrary demo values; may need tuning.
- Real Supabase schema and Cloudflare Worker code not implemented — only commented placeholders; API contracts TBD on integration.
- CSV export format chosen ad hoc; matching a specific BOQ/tender template unresolved.
- Edit persistence across sessions not implemented (ephemeral state).
- Alternate legacy name "OpenTender-AI" should not reappear; treat "DocuParse" as canonical everywhere.