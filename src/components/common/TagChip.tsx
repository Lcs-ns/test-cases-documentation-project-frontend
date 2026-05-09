import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Tag } from '@/types/models';

function hexToRgba(hex: string | null | undefined, alpha = 0.18) {
  if (!hex) return undefined;
  const m = hex.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!m) return undefined;
  const r = parseInt(m[1], 16);
  const g = parseInt(m[2], 16);
  const b = parseInt(m[3], 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function TagChip({
  tag,
  onRemove,
  className,
}: {
  tag: Pick<Tag, 'id' | 'name' | 'color'>;
  onRemove?: () => void;
  className?: string;
}) {
  const fg = tag.color ?? '#97abc1';
  const bg = hexToRgba(tag.color, 0.15) ?? 'rgba(255,255,255,0.05)';
  const border = hexToRgba(tag.color, 0.4) ?? 'rgba(255,255,255,0.08)';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px]',
        className,
      )}
      style={{ background: bg, color: fg, borderColor: border }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: fg }} />
      {tag.name}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="ml-0.5 rounded hover:bg-white/10"
          aria-label={`Remove ${tag.name}`}
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  );
}
