'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { FileScan, LayoutDashboard, Network, Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const links = [
  { href: '/', label: 'Home', icon: FileScan },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/architecture', label: 'Architecture', icon: Network },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
      <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-80">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/30">
            <FileScan className="h-5 w-5 text-primary" />
          </span>
            <span className="text-base font-semibold tracking-tight">
            Docu<span className="text-primary">Parse</span>
          </span>
          </Link>

          <nav className="flex items-center gap-1">
            {links.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                  <Link
                      key={href}
                      href={href}
                      className={cn(
                          'flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                          active
                              ? 'bg-primary/10 text-primary'
                              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      )}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{label}</span>
                  </Link>
              );
            })}
            <Button
                variant="ghost"
                size="icon"
                aria-label="Toggle theme"
                onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                className="ml-2"
            >
              {!mounted ? (
                  <Moon className="h-4 w-4" />
              ) : resolvedTheme === 'light' ? (
                  <Sun className="h-4 w-4" />
              ) : (
                  <Moon className="h-4 w-4" />
              )}
            </Button>
          </nav>
        </div>
      </header>
  );
}
