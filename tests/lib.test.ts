import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import { validateFile, MAX_FILE_SIZE_MB } from '../lib/validators';
import { generateMockLines, STATUS_META, type JobStatus } from '../lib/types';
import { cn } from '../lib/utils';
import { pipeline } from '../lib/mock-pipeline';

const createdJobIds: string[] = [];

afterEach(() => {
  while (createdJobIds.length > 0) {
    const id = createdJobIds.pop();
    if (id) pipeline.remove(id);
  }
});

describe('validateFile', () => {
  it('accepts a valid PDF under the size limit', () => {
    const file = { type: 'application/pdf', size: 1024 * 1024 } as File;
    assert.deepEqual(validateFile(file), { valid: true });
  });

  it('accepts a PDF at the exact 50MB boundary', () => {
    const file = {
      type: 'application/pdf',
      size: MAX_FILE_SIZE_MB * 1024 * 1024,
    } as File;
    assert.deepEqual(validateFile(file), { valid: true });
  });

  it('rejects non-PDF MIME types', () => {
    const file = { type: 'image/png', size: 1024 } as File;
    const result = validateFile(file);
    assert.equal(result.valid, false);
    assert.match(result.error ?? '', /PDF/i);
  });

  it('rejects PDFs larger than MAX_FILE_SIZE_MB with size details', () => {
    const file = {
      type: 'application/pdf',
      size: MAX_FILE_SIZE_MB * 1024 * 1024 + 512 * 1024,
    } as File;
    const result = validateFile(file);
    assert.equal(result.valid, false);
    assert.match(result.error ?? '', /50\.5MB/);
  });
});

describe('generateMockLines & STATUS_META', () => {
  it('clamps generated line count to at least 3 for small page counts', () => {
    assert.equal(generateMockLines(0).length, 3);
    assert.equal(generateMockLines(1).length, 3);
  });

  it('scales line count proportionally within the middle range', () => {
    assert.equal(generateMockLines(5).length, 9);
  });

  it('clamps generated line count to at most 14 for large PDFs', () => {
    assert.equal(generateMockLines(300).length, 14);
  });

  it('returns well-formed line items with valid confidence bounds', () => {
    const lines = generateMockLines(6);
    for (const line of lines) {
      assert.ok(line.id.length > 0);
      assert.ok(line.ref.length > 0);
      assert.ok(line.description.length > 0);
      assert.ok(line.quantity >= 2 && line.quantity <= 480);
      assert.ok(line.unitPrice >= 8 && line.unitPrice <= 240);
      assert.ok(line.confidence >= 0.55 && line.confidence <= 1);
      assert.equal(line.edited, false);
    }
  });

  it('defines metadata for every job status', () => {
    const statuses: JobStatus[] = [
      'queued',
      'processing',
      'review',
      'complete',
      'failed',
    ];
    for (const status of statuses) {
      assert.ok(STATUS_META[status].label);
      assert.ok(STATUS_META[status].dot);
      assert.ok(STATUS_META[status].badge);
    }
  });
});

describe('cn utility', () => {
  it('resolves conflicting Tailwind utility classes', () => {
    assert.equal(cn('px-2 py-1', 'px-4'), 'py-1 px-4');
  });

  it('ignores falsy conditional values', () => {
    assert.equal(cn('base', false && 'hidden', undefined, 'active'), 'base active');
  });
});

describe('MockPipeline', () => {
  it('enqueues a job in queued state and notifies subscribers', () => {
    const events: string[] = [];
    const unsubscribe = pipeline.subscribe((job) => {
      events.push(`${job.id}:${job.status}:${job.progress}`);
    });

    const job = pipeline.enqueue({
      name: 'sample-tender.pdf',
      sizeKb: 2400,
      pageCount: 12,
    });
    createdJobIds.push(job.id);
    unsubscribe();

    assert.equal(job.status, 'queued');
    assert.equal(job.progress, 0);
    assert.equal(job.lines.length, 0);
    assert.ok(events.includes(`${job.id}:queued:0`));
  });

  it('stops notifying a listener after unsubscribe and removes jobs cleanly', () => {
    let calls = 0;
    const unsubscribe = pipeline.subscribe(() => {
      calls += 1;
    });
    unsubscribe();

    const job = pipeline.enqueue({
      name: 'removed.pdf',
      sizeKb: 500,
      pageCount: 4,
    });
    assert.equal(calls, 0);

    pipeline.remove(job.id);
    assert.equal(
      pipeline.getAll().some((j) => j.id === job.id),
      false
    );
  });

  it('resets job state when retry is called', () => {
    const job = pipeline.enqueue({
      name: 'retry-test.pdf',
      sizeKb: 800,
      pageCount: 8,
    });
    createdJobIds.push(job.id);

    const emitted: { status: JobStatus; progress: number }[] = [];
    const unsubscribe = pipeline.subscribe((updated) => {
      if (updated.id === job.id) {
        emitted.push({ status: updated.status, progress: updated.progress });
      }
    });

    pipeline.retry(job.id);
    unsubscribe();

    assert.deepEqual(emitted, [{ status: 'queued', progress: 0 }]);
  });
});
