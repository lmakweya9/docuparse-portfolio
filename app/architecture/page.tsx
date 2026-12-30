// app/architecture/page.tsx
import Link from 'next/link';
import { ArrowLeft, Cloud, Layers, Zap, Database, Braces, Timer, ShieldCheck, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

function FlowNode({ icon: Icon, title, subtitle, detail }: { 
  icon: React.ComponentType<{ className?: string }>; 
  title: string; 
  subtitle: string; 
  detail: string; 
}) {
  return (
    <div className="flex items-start gap-4 rounded-xl border border-border/70 bg-card p-5 transition-colors hover:border-primary/40">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/25">
        <Icon className="h-5 w-5 text-primary" />
      </span>
      <div className="min-w-0">
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-primary">{subtitle}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{detail}</p>
      </div>
    </div>
  );
}

function FlowArrow({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center py-1">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary/70">
        <path d="M12 5v14M5 12l7 7 7-7"/>
      </svg>
      {label ? (
        <span className="mt-1 rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
          {label}
        </span>
      ) : null}
    </div>
  );
}

const batching = [
  {
    icon: Layers,
    title: 'Token-safe chunking',
    text: 'Pages are grouped into batches sized below the model context limit (8 pages per batch in this design). A 200-page document becomes ~25 independent batches.',
  },
  {
    icon: Timer,
    title: 'Queue-driven concurrency',
    text: 'Cloudflare Queues decouples upload from processing. Consumers pull batches with bounded concurrency, so a spike in uploads degrades latency instead of availability.',
  },
  {
    icon: Braces,
    title: 'Structured output contracts',
    text: 'Every batch request demands a strict JSON schema (ref, description, quantity, unit, rate, confidence). Malformed responses are treated as batch failures, not silently parsed.',
  },
  {
    icon: ShieldCheck,
    title: 'Confidence gating',
    text: 'Rows below an 80% confidence threshold flag the document for human review rather than being trusted blindly — the same gate the dashboard applies.',
  },
];

const errors = [
  {
    icon: RefreshCcw,
    title: 'Retries with backoff',
    text: 'Failed batches retry up to 3 times with exponential backoff and jitter. Idempotency keys keyed on (jobId, batchIndex) make retries safe.',
  },
  {
    icon: ShieldCheck,
    title: 'Failure isolation',
    text: 'One bad batch never poisons a job. Completed batches are persisted as they finish; the job ends in a "partial" state listing exactly which batches failed.',
  },
  {
    icon: Database,
    title: 'Durable state',
    text: 'Job and batch state live in Postgres (Supabase), so a worker crash loses nothing. Consumers acknowledge queue messages only after a successful write.',
  },
  {
    icon: Zap,
    title: 'Dead-letter queue',
    text: 'After final retry failure, batches move to a dead-letter queue with the raw error attached, where they can be replayed or inspected without blocking the main pipeline.',
  },
];

export default function ArchitecturePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Button asChild variant="ghost" className="mb-8 pl-0 hover:bg-transparent hover:text-primary">
        <Link href="/">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
        </Link>
      </Button>
      
      <h1 className="text-3xl font-bold tracking-tight mb-2">System Architecture</h1>
      <p className="text-xl text-muted-foreground mb-12">
        A production-grade serverless pipeline designed for high-throughput document processing 
        with enterprise reliability and cost efficiency.
      </p>

      {/* Pipeline Visualization */}
      <section className="mb-14">
        <h2 className="mb-6 text-xl font-semibold flex items-center gap-2">
          <Cloud className="h-6 w-6 text-primary" /> Request Flow
        </h2>
        <div className="mx-auto max-w-2xl space-y-2">
          <FlowNode
            icon={Cloud}
            title="1. Cloudflare Worker — Upload API"
            subtitle="Client entry point"
            detail="Accepts the file, validates size/type, stores the raw document in object storage, and returns a job id immediately. The browser never waits for extraction."
          />
          <FlowArrow label="enqueue" />
          <FlowNode
            icon={Layers}
            title="2. Cloudflare Queues"
            subtitle="Decoupling + backpressure"
            detail="One message per job. The queue absorbs traffic spikes and guarantees at-least-once delivery to the consumer worker."
          />
          <FlowArrow label="consumer pulls batch" />
          <FlowNode
            icon={Zap}
            title="3. Consumer Worker — Batcher"
            subtitle="Split pages, fan out"
            detail="Splits the document into 8-page batches and calls the AI model sequentially per job with bounded concurrency, writing progress after each batch."
          />
          <FlowArrow label="structured extraction" />
          <FlowNode
            icon={Braces}
            title="4. Gemini API"
            subtitle="Model call per batch"
            detail="Receives batch pages plus a strict JSON schema and returns structured line items with a per-row confidence score. Swap-in-able: any structured-output LLM works."
          />
          <FlowArrow label="persist results" />
          <FlowNode
            icon={Database}
            title="5. Supabase Postgres"
            subtitle="Durable state + realtime"
            detail="Results are written per batch. The UI subscribes over Supabase Realtime and updates live — no polling. TODO: enable in this environment once connected."
          />
        </div>
      </section>

      {/* Batching Strategy */}
      <section className="mb-14">
        <h2 className="mb-6 text-xl font-semibold">Batching Strategy</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {batching.map(({ icon: Icon, title, text }) => (
            <Card key={title} className="border-border/60">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2.5 text-base">
                  <Icon className="h-4 w-4 shrink-0 text-primary" />
                  {title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">{text}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Error Handling */}
      <section className="mb-14">
        <h2 className="mb-6 text-xl font-semibold">Error Handling</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {errors.map(({ icon: Icon, title, text }) => (
            <Card key={title} className="border-border/60">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2.5 text-base">
                  <Icon className="h-4 w-4 shrink-0 text-primary" />
                  {title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">{text}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Implementation Mapping */}
      <section>
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-base">What is live vs. stubbed here?</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <Badge variant="outline" className="mb-2 border-emerald-500/40 text-emerald-600 dark:text-emerald-400">
                Live in this build
              </Badge>
              <ul className="list-inside list-disc space-y-1 text-muted-foreground">
                <li>Queue state machine (queued → processing → review/complete/failed)</li>
                <li>Per-batch progress and failure simulation</li>
                <li>Confidence gating and editable results table</li>
                <li>CSV export of extracted rows</li>
              </ul>
            </div>
            <div>
              <Badge variant="outline" className="border-amber-500/40 text-amber-600 dark:text-amber-400">
                Mocked / TODO
              </Badge>
              <ul className="list-inside list-disc space-y-1 text-muted-foreground">
                <li>File upload — name and size read locally, pages invented</li>
                <li>Model calls — setTimeout replaces Gemini API calls</li>
                <li>Persistence — in-memory state; Supabase wiring stubbed with TODOs</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}