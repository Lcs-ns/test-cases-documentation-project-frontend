import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Spinner({ className, size = 16 }: { className?: string; size?: number }) {
  return <Loader2 className={cn('animate-spin text-accent', className)} style={{ width: size, height: size }} />;
}

export function PageLoader({ label }: { label?: string }) {
  return (
    <div className="flex flex-1 items-center justify-center gap-3 py-20 text-text-secondary">
      <Spinner size={18} />
      <span className="text-sm">{label ?? 'Loading…'}</span>
    </div>
  );
}

export function InlineLoader() {
  return (
    <div className="flex items-center justify-center py-8">
      <Spinner />
    </div>
  );
}
