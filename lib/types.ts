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
    badge:
      'border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400',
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
    badge:
      'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
  },
};

// Realistic SA Construction Tender BOQ Items for authentic demo data
const SA_TENDER_ITEMS = [
  { desc: 'Excavation to reduced level in soft material', unit: 'm³' },
  { desc: 'Reinforced concrete foundation strip (30MPa)', unit: 'm³' },
  { desc: 'High-tensile steel reinforcement Y16', unit: 'kg' },
  { desc: 'Formwork to vertical faces of columns', unit: 'm²' },
  { desc: 'Cement plaster to internal walls (15mm)', unit: 'm²' },
  { desc: 'Ceramic floor tiles 600x600mm incl. adhesive', unit: 'm²' },
  { desc: 'Aluminium sliding window assembly (powder coated)', unit: 'no.' },
  { desc: 'Sanitary ware: Close-coupled toilet suite', unit: 'no.' },
  { desc: 'Electrical conduit PVC 20mm embedded in slab', unit: 'm' },
  { desc: 'Site clearance and removal of rubble off-site', unit: 'lot' },
  { desc: 'Brickwork face brick 90mm cavity wall', unit: 'm²' },
  { desc: 'Roof waterproofing torch-on membrane', unit: 'm²' },
  { desc: 'Suspended ceiling system 600x600 grid', unit: 'm²' },
  { desc: 'Painting emulsion coat x3 on prepared surface', unit: 'm²' },
  { desc: 'Door ironmongery set chrome finish', unit: 'set' },
];

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

/** Generates realistic synthetic BOQ extraction results */
export function generateMockLines(pageCount: number): ExtractedLine[] {
  const count = Math.max(3, Math.min(14, Math.round(pageCount * 1.7)));
  
  return Array.from({ length: count }, (_, i) => {
    const item = SA_TENDER_ITEMS[i % SA_TENDER_ITEMS.length];
    const confidence =
      Math.random() < 0.15 ? rand(0.55, 0.79) : rand(0.8, 0.995);

    return {
      id: `L${Date.now().toString(36)}-${i}-${Math.random()
        .toString(36)
        .slice(2, 6)}`,
      ref: `${['A', 'B', 'C', 'D'][i % 4]}${10 + i * 3}`,
      description: item.desc,
      quantity: Math.round(rand(2, 480)),
      unit: item.unit,
      // Deliberately synthetic rate — no real pricing formula is used
      unitPrice: Number(rand(8, 240).toFixed(2)),
      confidence: Number(confidence.toFixed(3)),
      edited: false,
    };
  });
}