import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  FileStack,
  Layers,
  MousePointerClick,
  Network,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const features = [
  {
    icon: Clock,
    title: 'Async Queue',
    description:
      'Uploads are accepted instantly and queued for background processing. Workers consume jobs in batches so the UI never blocks on a slow extraction.',
  },
  {
    icon: Layers,
    title: 'Batch Extraction',
    description:
      'Document pages are chunked into token-safe batches before hitting the AI model, with automatic retries and per-batch failure isolation.',
  },
  {
    icon: MousePointerClick,
    title: 'Real-time UI',
    description:
      'Progress, status changes and extracted line items stream into the interface as they happen, with confidence flags routing low-trust rows to review.',
  },
];

const stats = [
  {
    icon: FileStack,
    value: 'Scalable Ingestion',
    label: 'Handles documents up to 500+ pages via chunked processing',
  },
  {
    icon: Zap,
    value: 'Smart Batching',
    label: 'Token-optimized extraction with automatic retry logic',
  },
  {
    icon: BadgeCheck,
    value: 'Resilient Processing',
    label: 'Exponential backoff with failure isolation',
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="grid-pattern absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="outline" className="mb-6 border-primary/40 bg-primary/10 text-primary">
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              Intelligent Document Extraction
            </Badge>
            <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
              Intelligent <span className="text-gradient">Document Extraction</span> for
              Construction Tenders
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
              A serverless pipeline engineered to ingest complex PDFs, extract Bill of Quantities,
              and deliver structured financial data with enterprise-grade reliability.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="group min-w-52">
                <Link href="/dashboard">
                  Open Dashboard
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="min-w-52">
                <Link href="/architecture">
                  <Network className="mr-2 h-4 w-4" />
                  View Architecture
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-y border-border/60 bg-card/50">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6">
          {stats.map(({ icon: Icon, value, label }) => (
            <div key={value} className="flex items-center justify-center gap-3">
              <Icon className="h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Feature cards */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight">Pipeline principles</h2>
          <p className="mt-3 text-muted-foreground">
            Three ideas carry the whole design. Each maps to a concrete piece of the backend you can
            inspect in the source.
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <Card
              key={title}
              className="group border-border/60 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
            >
              <CardHeader>
                <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/25 transition-colors group-hover:bg-primary/15">
                  <Icon className="h-5 w-5 text-primary" />
                </span>
                <CardTitle className="text-lg">{title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">{description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="mt-14 text-center">
          <Button asChild variant="secondary" size="lg">
            <Link href="/dashboard">
              Try the dashboard
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
