import * as React from 'react';
import { cn } from '@/lib/utils';

interface TabsProps {
  value: string;
  onChange: (value: string) => void;
  items: Array<{ value: string; label: React.ReactNode; count?: number }>;
  className?: string;
}

export function Tabs({ value, onChange, items, className }: TabsProps) {
  return (
    <div className={cn('flex gap-1 border-b border-border', className)}>
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            onClick={() => onChange(item.value)}
            className={cn(
              'relative -mb-px flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors',
              active
                ? 'border-accent text-text-primary'
                : 'border-transparent text-text-secondary hover:text-text-primary',
            )}
          >
            {item.label}
            {item.count != null && (
              <span className={cn(
                'rounded-full px-1.5 py-0.5 font-mono text-[10px]',
                active ? 'bg-accent/15 text-accent' : 'bg-white/[0.06] text-text-muted',
              )}>
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
