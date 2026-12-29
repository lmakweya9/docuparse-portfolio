'use client';

// ---------------------------------------------------------------------------
// MOCK BACKEND — simulates the serverless pipeline client-side.
//
// Production flow (see /architecture):
//   Browser -> Cloudflare Worker (upload API) -> Cloudflare Queues
//   -> Consumer Worker (batching) -> Gemini API (structured extraction)
//   -> Supabase Postgres (persisted results) -> real-time UI via Supabase
//      Realtime channel.
//
// This module replaces every network hop with setTimeout + mock responses so
// the demo runs fully offline. TODO markers show where live wiring goes.
// ---------------------------------------------------------------------------

import type { DocumentJob, ExtractedLine } from './types';
import { generateMockLines } from './types';

type Listener = (job: DocumentJob) => void;

class MockPipeline {
  private jobs = new Map<string, DocumentJob>();
  private listeners = new Set<Listener>();
  private timers = new Map<string, ReturnType<typeof setTimeout>[]>();

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getAll(): DocumentJob[] {
    return Array.from(this.jobs.values()).sort((a, b) => b.createdAt - a.createdAt);
  }

  private emit(job: DocumentJob) {
    this.jobs.set(job.id, { ...job });
    this.listeners.forEach((l) => l({ ...job }));
    // TODO: Replace with supabase.channel('jobs').send() / .update() on
    // 'documents' table for real-time multi-client sync.
  }

  /**
   * Enqueue a "file" for processing. In production this is a fetch() to the
   * Cloudflare Worker upload endpoint returning a job id; here we fabricate
   * one immediately and drive state transitions with timeouts.
   */
  enqueue(
    file: { name: string; sizeKb: number; pageCount: number },
    opts?: { forceFail?: boolean }
  ): DocumentJob {
    const id = `job-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 7)}`;
    const job: DocumentJob = {
      id,
      fileName: file.name,
      fileSizeKb: file.sizeKb,
      pageCount: file.pageCount,
      status: 'queued',
      progress: 0,
      batchId: `batch-${Math.ceil(Math.random() * 4)}`,
      createdAt: Date.now(),
      lines: [],
    };
    this.emit(job);
    this.run(id, opts?.forceFail ?? false);
    return job;
  }

  /**
   * Simulates: queue pickup -> worker batch call to Gemini API -> parse ->
   * write results. Low-confidence items land the job in "review" state,
   * mirroring how a human-in-the-loop gate would work.
   */
  private run(id: string, forceFail: boolean) {
    const t: ReturnType<typeof setTimeout>[] = [];
    this.timers.set(id, t);
    const at = (ms: number, fn: () => void) =>
      t.push(setTimeout(fn, ms));

    const job = this.jobs.get(id);
    if (!job) return;

    // -- Queue consumer picks the job (Cloudflare Queues -> consumer worker)
    at(900, () => {
      const cur = this.jobs.get(id);
      if (!cur) return;
      this.emit({ ...cur, status: 'processing', startedAt: Date.now(), progress: 10 });
    });

    // -- Batching: pages are chunked, each batch sent to Gemini sequentially
    const progressSteps = [25, 45, 65, 85];
    progressSteps.forEach((p, i) => {
      at(1400 + i * 1100, () => {
        const cur = this.jobs.get(id);
        if (!cur) return;
        this.emit({ ...cur, progress: p });
      });
    });

    at(1400 + progressSteps.length * 1100 + 600, () => {
      const cur = this.jobs.get(id);
      if (!cur) return;

      if (forceFail) {
        // Simulated upstream failure (e.g. provider 429 / malformed batch).
        this.emit({
          ...cur,
          status: 'failed',
          progress: 100,
          completedAt: Date.now(),
          error: 'Mock error: extraction batch rejected after 3 retries.',
        });
        return;
      }

      const lines: ExtractedLine[] = generateMockLines(cur.pageCount);
      const needsReview = lines.some((l) => l.confidence < 0.8);
      this.emit({
        ...cur,
        status: needsReview ? 'review' : 'complete',
        progress: 100,
        completedAt: Date.now(),
        lines,
      });
    });
  }

  retry(id: string) {
    const cur = this.jobs.get(id);
    if (!cur) return;
    this.clearTimers(id);
    this.emit({
      ...cur,
      status: 'queued',
      progress: 0,
      error: undefined,
      startedAt: undefined,
      completedAt: undefined,
    });
    this.run(id, false);
  }

  remove(id: string) {
    this.clearTimers(id);
    this.jobs.delete(id);
    // TODO: DELETE FROM documents WHERE id = ... via Supabase client.
  }

  /** Persist an inline edit from the results table. */
  updateLine(jobId: string, lineId: string, patch: Partial<ExtractedLine>) {
    const cur = this.jobs.get(jobId);
    if (!cur) return;
    this.emit({
      ...cur,
      lines: cur.lines.map((l) =>
        l.id === lineId ? { ...l, ...patch, edited: true } : l
      ),
    });
    // TODO: UPDATE documents SET lines = ... via Supabase client.
  }

  private clearTimers(id: string) {
    this.timers.get(id)?.forEach(clearTimeout);
    this.timers.delete(id);
  }
}

// Module-level singleton: the demo keeps all state in the browser session.
// TODO: remove entirely once Supabase-backed API routes are live.
export const pipeline = new MockPipeline();
