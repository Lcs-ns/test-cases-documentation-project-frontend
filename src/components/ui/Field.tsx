import * as React from 'react';
import { cn } from '@/lib/utils';

export function Field({
  label,
  error,
  hint,
  required,
  children,
  className,
}: {
  label?: React.ReactNode;
  error?: string;
  hint?: React.ReactNode;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
          {label}
          {required && <span className="ml-1 text-accent">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs text-status-red">{error}</p>
      ) : hint ? (
        <p className="text-xs text-text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
