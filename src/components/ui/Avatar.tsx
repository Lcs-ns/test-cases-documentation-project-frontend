import { cn, initials as toInitials } from '@/lib/utils';

const PALETTE = [
  'bg-status-blue/20 text-status-blue',
  'bg-status-green/20 text-status-green',
  'bg-status-amber/20 text-status-amber',
  'bg-status-violet/20 text-status-violet',
  'bg-accent/15 text-accent',
];

function pickColor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h << 5) - h + name.charCodeAt(i);
  return PALETTE[Math.abs(h) % PALETTE.length];
}

export function Avatar({
  name,
  size = 'md',
  className,
}: {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const sizeCls = {
    xs: 'h-5 w-5 text-[8px]',
    sm: 'h-7 w-7 text-[10px]',
    md: 'h-9 w-9 text-[11px]',
    lg: 'h-12 w-12 text-xs',
  }[size];
  return (
    <span
      className={cn(
        'inline-grid place-items-center rounded-full font-mono font-semibold tracking-wider',
        sizeCls,
        pickColor(name),
        className,
      )}
    >
      {toInitials(name)}
    </span>
  );
}
