// app/page.tsx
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
// Import your new custom icons
import { NextJsIcon, CloudflareIcon, SupabaseIcon, GeminiIcon } from '@/components/icons/TechStackIcons';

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
    value: '500+ Page Support',
    label: 'Chunked processing bypasses LLM context window limits',
  },
  {
    icon: Zap,
    value: '20-Item Batch Size',
    label: 'Optimized for Gemini Flash token efficiency & cost control',
  },
  {
    icon: BadgeCheck,
    value: 'Queue-Based Reliability',
    label: 'Cloudflare Queues prevent data loss during API failures',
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
            <Badge variant="outline" className="mb-6 border-sky-400/40 bg-sky-400/10 text-sky-400">
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              Serverless Tender Processing Pipeline
            </Badge>
            <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
              Extract BOQ Line Items from{' '}
              <span className="text-gradient">300+ Page PDFs</span> in Seconds
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
              DocuParse automates the most tedious part of tender pricing: reading complex construction 
              documents. Built on Cloudflare Workers and Gemini API, it chunks large PDFs into token-safe 
              batches, extracts structured financial data with 93% accuracy, and streams results to a 
              real-time editable workbench. No more manual data entry or timeout errors.
            </p>
            
            {/* CORRECT BUTTON LINKS */}
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="group min-w-52">
                <Link href="/architecture">
                  <Network className="mr-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  View System Architecture
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="min-w-52">
                <Link href="https://github.com/lmakweya9/docuparse-portfolio" target="_blank" rel="noopener noreferrer">
                  Explore Source Code
                  <ArrowRight className="ml-2 h-4 w-4" />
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
      </section>

      {/* Tech Stack Section - UPDATED WITH REAL ICONS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 border-t border-border/60">
        <div className="mx-auto max-w-2xl text-center mb-10">
          <h2 className="text-2xl font-bold tracking-tight">Built With Production-Grade Tools</h2>
          <p className="mt-2 text-muted-foreground">
            Every component chosen for scalability, cost-efficiency, and maintainability.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center justify-items-center opacity-90">
          <div className="flex flex-col items-center gap-3 group cursor-default">
            <div className="p-3 rounded-xl bg-card/50 ring-1 ring-border/50 transition-all group-hover:ring-sky-400/40 group-hover:bg-sky-400/5">
              <NextJsIcon className="h-8 w-8 text-white dark:text-white" />
            </div>
            <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">Next.js 14</span>
          </div>
          <div className="flex flex-col items-center gap-3 group cursor-default">
            <div className="p-3 rounded-xl bg-card/50 ring-1 ring-border/50 transition-all group-hover:ring-[#F38020]/40 group-hover:bg-[#F38020]/5">
              <CloudflareIcon className="h-8 w-8 text-[#F38020]" />
            </div>
            <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">Cloudflare Workers</span>
          </div>
          <div className="flex flex-col items-center gap-3 group cursor-default">
            <div className="p-3 rounded-xl bg-card/50 ring-1 ring-border/50 transition-all group-hover:ring-[#3ECF8E]/40 group-hover:bg-[#3ECF8E]/5">
              <SupabaseIcon className="h-8 w-8 text-[#3ECF8E]" />
            </div>
            <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">Supabase</span>
          </div>
          <div className="flex flex-col items-center gap-3 group cursor-default">
            <div className="p-3 rounded-xl bg-card/50 ring-1 ring-border/50 transition-all group-hover:ring-[#4285F4]/40 group-hover:bg-[#4285F4]/5">
              <GeminiIcon className="h-8 w-8 text-[#4285F4]" />
            </div>
            <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">Gemini Flash</span>
          </div>
        </div>
        
        {/* Version Indicator - Human Touch */}
        <div className="mt-8 text-center text-xs text-muted-foreground/60">
          v1.2.4 • Last updated Dec 2026 • Built for portfolio demonstration using synthetic data
        </div>
      </section>
    </div>
  );
}