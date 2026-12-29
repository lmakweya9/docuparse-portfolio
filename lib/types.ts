// TODO: Replace mock types with generated Supabase types once connected:
//   type Job = Database['public']['Tables']['documents']['Row']

export type JobStatus =
  | 'queued'
  | 'processing'
  | 'review'
  | 'complete'
  | 'failed';

export interface ExtractedLine {
  id: string;
  ref: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  confidence: number; // 0-1, mock AI confidence score
  edited: boolean;
}

export interface DocumentJob {
  id: string;
  fileName: string;
  fileSizeKb: number;
  pageCount: number;
  status: JobStatus;
  progress: number; // 0-100
  batchId: string;
  createdAt: number;
  startedAt?: number;
  completedAt?: number;
  error?: string;
  lines: ExtractedLine[];
}

export const STATUS_META: Record<
  JobStatus,
  { label: string; dot: string; badge: string }
> = {
  queued: {
    label: 'Queued',
    dot: 'bg-sky-400',
    badge: 'border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400',
  },
  processing: {
    label: 'Processing',
    dot: 'bg-amber-400',
    badge:
      'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
  review: {
    label: 'Needs review',
    dot: 'bg-orange-400',
    badge:
      'border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400',
  },
  complete: {
    label: 'Complete',
    dot: 'bg-emerald-400',
    badge:
      'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  failed: {
    label: 'Failed',
    dot: 'bg-red-400',
    badge: 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
  },
};

const UNITS = ['m', 'm2', 'm3', 'no.', 'kg', 'lot'];
const WORK_SECTIONS = [
  'Substructure excavation',
  'Concrete foundation slab',
  'Reinforcement steel supply',
  'Formwork to columns',
  'Brickwork and blockwork',
  'Roof waterproofing membrane',
  'Internal partition framing',
  'Suspended ceiling system',
  'Vinyl flooring finish',
  'Painting and decorating',
  'Aluminium window assembly',
  'Door ironmongery set',
  'Sanitary pipework install',
  'Electrical containment run',
  'HVAC ductwork section',
  'Site fencing and hoarding',
];

const DESCRIPTION_TAILS = [
  'to structural spec rev. B',
  'including fixings and labour',
  'measured net over content',
  'as per synthetic spec sheet',
  'incl. waste allowance 5%',
  'bench-marked to gridline',
];

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Generates a fully synthetic extraction result — no real tender data. */
export function generateMockLines(pageCount: number): ExtractedLine[] {
  const count = Math.max(3, Math.min(14, Math.round(pageCount * 1.7)));
  return Array.from({ length: count }, (_, i) => {
    const confidence =
      Math.random() < 0.15 ? rand(0.55, 0.79) : rand(0.8, 0.995);
    return {
      id: `L${Date.now().toString(36)}-${i}-${Math.random()
        .toString(36)
        .slice(2, 6)}`,
      ref: `${['A', 'B', 'C', 'D'][i % 4]}${10 + i * 3}`,
      description: `${pick(WORK_SECTIONS)}, ${pick(DESCRIPTION_TAILS)}`,
      quantity: Math.round(rand(2, 480)),
      unit: pick(UNITS),
      // Deliberately synthetic rate — no real pricing formula is used.
      unitPrice: Number(rand(8, 240).toFixed(2)),
      confidence: Number(confidence.toFixed(3)),
      edited: false,
    };
  });
}
