import * as React from 'react';
import { cn } from '@/lib/utils';

export type BadgeTone =
  | 'neutral'
  | 'accent'
  | 'green'
  | 'amber'
  | 'red'
  | 'blue'
  | 'violet'
  | 'gray';

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-white/[0.06] text-text-secondary',
  accent: 'bg-accent/12 text-accent',
  green: 'bg-status-green/15 text-status-green',
  amber: 'bg-status-amber/15 text-status-amber',
  red: 'bg-status-red/15 text-status-red',
  blue: 'bg-status-blue/15 text-status-blue',
  violet: 'bg-status-violet/15 text-status-violet',
  gray: 'bg-white/[0.04] text-text-muted',
};

export function Badge({
  tone = 'neutral',
  className,
  children,
  dot,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-mono text-[10px] tracking-[0.04em]',
        TONES[tone],
        className,
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full bg-current')} />}
      {children}
    </span>
  );
}
