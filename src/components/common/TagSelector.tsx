import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, Plus } from 'lucide-react';
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown';
import { TagChip } from './TagChip';
import { tagsApi } from '@/api';
import type { Tag } from '@/types/models';

export function TagSelector({
  value,
  onChange,
}: {
  value: Tag[];
  onChange: (tags: Tag[]) => void;
}) {
  const [search, setSearch] = useState('');
  const { data } = useQuery({
    queryKey: ['tags-picker', search],
    queryFn: () => tagsApi.list({ search, limit: 50 }),
  });

  const ids = new Set(value.map((t) => t.id));

  return (
    <div className="rounded-lg border border-border bg-white/[0.02] p-2.5">
      <div className="flex flex-wrap items-center gap-1.5">
        {value.length === 0 && <span className="px-1 text-xs text-text-muted">No tags</span>}
        {value.map((t) => (
          <TagChip key={t.id} tag={t} onRemove={() => onChange(value.filter((v) => v.id !== t.id))} />
        ))}
        <Dropdown
          trigger={
            <span className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 font-mono text-[10px] text-text-secondary hover:border-accent hover:text-accent">
              <Plus className="h-3 w-3" /> Add tag
            </span>
          }
        >
          <div className="w-[240px] py-1">
            <div className="px-2 pb-1">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tags…"
                className="w-full rounded-md border border-border bg-surface px-2 py-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              />
            </div>
            <div className="max-h-[200px] overflow-y-auto">
              {data?.data.length === 0 ? (
                <div className="px-3 py-2 text-xs text-text-muted">No tags found</div>
              ) : (
                data?.data.map((t) => (
                  <DropdownItem
                    key={t.id}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (ids.has(t.id)) onChange(value.filter((v) => v.id !== t.id));
                      else onChange([...value, t]);
                    }}
                  >
                    <TagChip tag={t} />
                    <span className="ml-auto">
                      {ids.has(t.id) && <Check className="h-3.5 w-3.5 text-accent" />}
                    </span>
                  </DropdownItem>
                ))
              )}
            </div>
          </div>
        </Dropdown>
      </div>
    </div>
  );
}
