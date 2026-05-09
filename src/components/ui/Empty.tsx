import * as React from 'react';
import { cn } from '@/lib/utils';

export function Empty({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-white/[0.01] px-6 py-14 text-center',
        className,
      )}
    >
      {icon && <div className="grid h-12 w-12 place-items-center rounded-full bg-accent/10 text-accent">{icon}</div>}
      <div>
        <h3 className="text-sm font-medium text-text-primary">{title}</h3>
        {description && <p className="mt-1 max-w-sm text-xs text-text-secondary">{description}</p>}
      </div>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
