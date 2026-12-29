import { ShieldAlert } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            © 2026 Lesego Makweya. All rights reserved.
          </p>
          <div className="flex items-center gap-2 rounded-lg border border-border/60 bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>
              Built for portfolio demonstration using synthetic data. Not affiliated with any
              commercial entity.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
