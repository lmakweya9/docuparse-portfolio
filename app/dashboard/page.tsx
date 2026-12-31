'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  CircleAlert,
  Download,
  FileText,
  Loader2,
  RotateCcw,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { pipeline } from '@/lib/mock-pipeline';
import { STATUS_META, type DocumentJob } from '@/lib/types';
import { validateFile } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

type DragState = 'idle' | 'over';

export default function DashboardPage() {
  const [jobs, setJobs] = useState<DocumentJob[]>([]);
  const [dragState, setDragState] = useState<DragState>('idle');
  const [exportingJobId, setExportingJobId] = useState<string | null>(null);

  // Subscribe to mock pipeline state changes
  useEffect(() => {
    setJobs(pipeline.getAll());
    return pipeline.subscribe((job) => {
      setJobs((prev) => {
        const idx = prev.findIndex((j) => j.id === job.id);
        if (idx === -1) return [job, ...prev];
        const next = [...prev];
        next[idx] = job;
        return next;
      });
    });
  }, []);

  const activeCount = useMemo(
    () => jobs.filter((j) => j.status === 'queued' || j.status === 'processing').length,
    [jobs]
  );

  // Production-grade file validation before enqueueing
  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;

      Array.from(files).forEach((file) => {
        const validation = validateFile(file);

        if (!validation.valid) {
          toast.error('Upload Failed', { description: validation.error });
          return;
        }

        const sizeKb = Math.max(1, Math.round(file.size / 1024));
        const pageCount = Math.max(1, Math.min(500, Math.round(sizeKb / 55)));

        pipeline.enqueue({ name: file.name, sizeKb, pageCount });
        toast.success('Queued for processing', {
          description: `${file.name} — ${pageCount} pages queued`,
        });
      });
    },
    []
  );

  // Optimistic UI for CSV export with loading state
  const exportCsv = async (job: DocumentJob) => {
    setExportingJobId(job.id);
    try {
      const header = 'Ref,Description,Quantity,Unit,Unit Price,Confidence,Edited';
      const rows = job.lines.map((l) =>
        [
          l.ref,
          `"${l.description.replace(/"/g, '""')}"`,
          l.quantity,
          l.unit,
          l.unitPrice.toFixed(2),
          l.confidence.toFixed(2),
          l.edited ? 'yes' : 'no',
        ].join(',')
      );

      const blob = new Blob([[header, ...rows].join('\n')], {
        type: 'text/csv;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${job.fileName.replace(/\.[^.]+$/, '')}-extracted.csv`;
      a.click();
      URL.revokeObjectURL(url);

      await new Promise((r) => setTimeout(r, 300)); // Simulate network delay
      toast.success('Exported CSV', { description: `${job.lines.length} line items exported` });
    } catch {
      toast.error('Export failed', { description: 'Please try again.' });
    } finally {
      setExportingJobId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Processing Dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Upload documents, watch the queue process them, then review and edit the extracted
          line items.
        </p>
      </div>

      {/* Upload zone */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg">Upload documents</CardTitle>
          <CardDescription>
            Drag and drop PDFs, or click to browse. Files are validated locally before processing.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragState('over');
            }}
            onDragLeave={() => setDragState('idle')}
            onDrop={(e) => {
              e.preventDefault();
              setDragState('idle');
              handleFiles(e.dataTransfer.files);
            }}
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-12 text-center transition-all duration-200',
              dragState === 'over'
                ? 'border-primary bg-primary/5 scale-[1.01]'
                : 'border-border hover:border-primary/50 hover:bg-muted/40'
            )}
          >
            <input
              type="file"
              accept=".pdf,application/pdf"
              multiple
              className="hidden"
              onChange={(e) => {
                handleFiles(e.target.files);
                e.target.value = '';
              }}
            />
            <span
              className={cn(
                'flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 transition-transform',
                dragState === 'over' && 'scale-110'
              )}
            >
              <UploadCloud className="h-7 w-7 text-primary" />
            </span>
            <div>
              <p className="font-medium">
                {dragState === 'over' ? 'Drop to enqueue' : 'Drag PDFs here or click to upload'}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                PDF only · Max 50MB · Up to 500+ pages
              </p>
            </div>
          </label>
        </CardContent>
      </Card>

      {/* Processing status */}
      <div className="mb-8 flex items-center gap-3 rounded-xl border border-border/60 bg-card/60 px-4 py-3">
        {activeCount > 0 ? (
          <Loader2 className="h-4 w-4 animate-spin text-amber-500" />
        ) : (
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute h-full w-full rounded-full bg-emerald-400 animate-pulse-ring" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </span>
        )}
        <p className="text-sm text-muted-foreground">
          {activeCount > 0
            ? `${activeCount} job${activeCount > 1 ? 's' : ''} in the queue`
            : 'Queue idle — all jobs settled'}
        </p>
      </div>

      {/* Jobs list */}
      {jobs.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <FileText className="h-10 w-10 text-muted-foreground/50" />
            <p className="font-medium">No documents yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Upload a PDF above to see the mock queue, batching progress and extraction results.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onExport={() => exportCsv(job)}
              isExporting={exportingJobId === job.id}
              onRetry={() => pipeline.retry(job.id)}
              onRemove={() => {
                pipeline.remove(job.id);
                setJobs((prev) => prev.filter((j) => j.id !== job.id));
              }}
              onUpdateLine={(lineId, patch) => pipeline.updateLine(job.id, lineId, patch)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function JobCard({
  job,
  onExport,
  isExporting,
  onRetry,
  onRemove,
  onUpdateLine,
}: {
  job: DocumentJob;
  onExport: () => void;
  isExporting: boolean;
  onRetry: () => void;
  onRemove: () => void;
  onUpdateLine: (lineId: string, patch: { description?: string; quantity?: number; unitPrice?: number }) => void;
}) {
  const meta = STATUS_META[job.status];
  const lowConfidence = job.lines.filter((l) => l.confidence < 0.8).length;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="truncate text-base">{job.fileName}</CardTitle>
            <CardDescription className="mt-1">
              {job.id} · {job.fileSizeKb.toLocaleString()} KB · {job.pageCount} pages ·{' '}
              {job.batchId}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={meta.badge}>
              <span className={cn('mr-1.5 h-1.5 w-1.5 rounded-full', meta.dot)} />
              {meta.label}
            </Badge>
            {job.status === 'complete' || job.status === 'review' ? (
              <Button size="sm" variant="secondary" onClick={onExport} disabled={isExporting}>
                {isExporting ? (
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="mr-1.5 h-3.5 w-3.5" />
                )}
                {isExporting ? 'Exporting...' : 'Export CSV'}
              </Button>
            ) : null}
            {job.status === 'failed' ? (
              <Button size="sm" variant="outline" onClick={onRetry}>
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                Retry
              </Button>
            ) : null}
            <Button size="sm" variant="ghost" aria-label="Remove job" onClick={onRemove}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {(job.status === 'processing' || job.status === 'queued') && (
          <div className="mt-2 flex items-center gap-3">
            <Progress value={job.progress} className="h-2 flex-1" />
            <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">
              {job.progress}%
            </span>
          </div>
        )}
        {job.error ? (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-destructive">
            <CircleAlert className="h-4 w-4 shrink-0" />
            {job.error}
          </p>
        ) : null}
      </CardHeader>

      {(job.status === 'complete' || job.status === 'review') && job.lines.length > 0 && (
        <CardContent>
          {job.status === 'review' && (
            <p className="mb-3 rounded-lg border border-orange-500/30 bg-orange-500/10 px-3 py-2 text-xs font-medium text-orange-600 dark:text-orange-400">
              {lowConfidence} row{lowConfidence > 1 ? 's' : ''} flagged below the 80% confidence
              threshold — please review before exporting.
            </p>
          )}
          <ScrollArea className="max-w-full">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">Ref</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="w-28 text-right">Quantity</TableHead>
                  <TableHead className="w-16">Unit</TableHead>
                  <TableHead className="w-28 text-right">Unit price</TableHead>
                  <TableHead className="w-24 text-right">Confidence</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {job.lines.map((line) => (
                  <TableRow key={line.id}>
                    <TableCell className="font-mono text-xs">{line.ref}</TableCell>
                    <TableCell>
                      <Input
                        defaultValue={line.description}
                        onBlur={(e) => {
                          const v = e.target.value;
                          if (v !== line.description) onUpdateLine(line.id, { description: v });
                        }}
                        className="h-8 border-transparent bg-transparent px-2 hover:border-input focus:bg-background"
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <Input
                        type="number"
                        defaultValue={line.quantity}
                        onBlur={(e) => {
                          const v = Number(e.target.value);
                          if (v !== line.quantity) onUpdateLine(line.id, { quantity: v });
                        }}
                        className="h-8 border-transparent bg-transparent px-2 text-right hover:border-input focus:bg-background"
                      />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{line.unit}</TableCell>
                    <TableCell className="text-right">
                      <Input
                        type="number"
                        step="0.01"
                        defaultValue={line.unitPrice}
                        onBlur={(e) => {
                          const v = Number(e.target.value);
                          if (v !== line.unitPrice) onUpdateLine(line.id, { unitPrice: v });
                        }}
                        className="h-8 border-transparent bg-transparent px-2 text-right hover:border-input focus:bg-background"
                      />
                    </TableCell>
                    <TableCell
                      className={cn(
                        'text-right font-mono text-xs tabular-nums',
                        line.confidence < 0.8
                          ? 'font-semibold text-orange-500'
                          : 'text-muted-foreground'
                      )}
                    >
                      {(line.confidence * 100).toFixed(1)}%
                      {line.edited && (
                        <span className="ml-1.5 text-[10px] uppercase text-primary">edited</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      )}
    </Card>
  );
}