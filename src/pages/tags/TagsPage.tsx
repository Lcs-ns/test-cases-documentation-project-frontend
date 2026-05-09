import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Search, Tags as TagsIcon, Trash2, Pencil, MoreVertical } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Field } from '@/components/ui/Field';
import { Card } from '@/components/ui/Card';
import { Empty } from '@/components/ui/Empty';
import { Dialog } from '@/components/ui/Dialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { InlineLoader } from '@/components/ui/Spinner';
import { Pagination } from '@/components/ui/Pagination';
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown';
import { tagsApi, toApiError } from '@/api';
import { useDebounce } from '@/hooks/useDebounce';
import type { Tag } from '@/types/models';
import { TagChip } from '@/components/common/TagChip';

const schema = z.object({
  name: z
    .string()
    .min(1)
    .max(50)
    .regex(/^[a-z0-9-_]+$/, 'Lowercase letters, numbers, hyphens, underscores'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Use hex color').optional().or(z.literal('')),
});
type FormValues = z.infer<typeof schema>;

const PRESET_COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#A78BFA', '#22C55E', '#F59E0B', '#3B82F6'];

export function TagsPage() {
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search, 250);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<{ mode: 'create' } | { mode: 'edit'; tag: Tag } | null>(null);
  const [confirm, setConfirm] = useState<Tag | null>(null);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['tags', { search: debounced, page }],
    queryFn: () => tagsApi.list({ search: debounced, page, limit: 30 }),
  });

  const createMutation = useMutation({
    mutationFn: (input: FormValues) => tagsApi.create({ ...input, color: input.color || undefined }),
    onSuccess: () => {
      toast.success('Tag created');
      qc.invalidateQueries({ queryKey: ['tags'] });
      setOpen(null);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, ...input }: { id: string } & FormValues) =>
      tagsApi.update(id, { ...input, color: input.color || undefined }),
    onSuccess: () => {
      toast.success('Tag updated');
      qc.invalidateQueries({ queryKey: ['tags'] });
      setOpen(null);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => tagsApi.remove(id),
    onSuccess: () => {
      toast.success('Tag deleted');
      qc.invalidateQueries({ queryKey: ['tags'] });
      setConfirm(null);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  return (
    <>
      <PageHeader
        kicker="Library"
        title="Tags"
        subtitle="Tags are global. Use them to slice cases by feature, theme, or risk."
        actions={
          <Button onClick={() => setOpen({ mode: 'create' })} leftIcon={<Plus className="h-4 w-4" />}>
            New tag
          </Button>
        }
      />

      <div className="mb-4">
        <Input
          placeholder="Search tags…"
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
          leftIcon={<Search className="h-4 w-4" />}
          className="max-w-sm"
        />
      </div>

      {isLoading ? (
        <InlineLoader />
      ) : data && data.data.length > 0 ? (
        <Card>
          <div className="divide-y divide-border">
            {data.data.map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 p-3">
                <div className="flex items-center gap-3">
                  <TagChip tag={t} />
                  <span className="font-mono text-[10px] text-text-muted">{t.color ?? '—'}</span>
                </div>
                <Dropdown
                  trigger={
                    <span className="inline-grid h-8 w-8 place-items-center rounded-lg text-text-muted hover:bg-white/[0.04] hover:text-text-primary">
                      <MoreVertical className="h-4 w-4" />
                    </span>
                  }
                >
                  <div className="w-[160px] py-1">
                    <DropdownItem onClick={() => setOpen({ mode: 'edit', tag: t })}>
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </DropdownItem>
                    <DropdownItem destructive onClick={() => setConfirm(t)}>
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </DropdownItem>
                  </div>
                </Dropdown>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <Empty
          icon={<TagsIcon className="h-5 w-5" />}
          title="No tags yet"
          description="Create tags to label test cases for filtering and reporting."
          action={
            <Button onClick={() => setOpen({ mode: 'create' })} leftIcon={<Plus className="h-4 w-4" />}>
              New tag
            </Button>
          }
        />
      )}

      <div className="mt-6">
        <Pagination meta={data?.meta} onPage={setPage} />
      </div>

      {open && (
        <TagFormDialog
          open
          onClose={() => setOpen(null)}
          mode={open.mode}
          initial={open.mode === 'edit' ? { name: open.tag.name, color: open.tag.color ?? '' } : { name: '', color: '' }}
          onSubmit={(vals) =>
            open.mode === 'edit' ? updateMutation.mutate({ id: open.tag.id, ...vals }) : createMutation.mutate(vals)
          }
          loading={createMutation.isPending || updateMutation.isPending}
        />
      )}

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={() => confirm && deleteMutation.mutate(confirm.id)}
        title={`Delete tag "${confirm?.name ?? ''}"?`}
        description="The tag will be removed from any associated test cases."
        confirmLabel="Delete tag"
        destructive
        loading={deleteMutation.isPending}
      />
    </>
  );
}

function TagFormDialog({
  open,
  onClose,
  mode,
  initial,
  onSubmit,
  loading,
}: {
  open: boolean;
  onClose: () => void;
  mode: 'create' | 'edit';
  initial: FormValues;
  onSubmit: (vals: FormValues) => void;
  loading?: boolean;
}) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: initial });
  const color = watch('color');
  const name = watch('name');

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={mode === 'create' ? 'New tag' : 'Edit tag'}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={loading}>
            {mode === 'create' ? 'Create tag' : 'Save'}
          </Button>
        </>
      }
    >
      <form className="space-y-4 p-5">
        <Field label="Name" error={errors.name?.message} required hint="Lowercase, no spaces">
          <Input invalid={!!errors.name} placeholder="smoke" {...register('name')} />
        </Field>
        <Field label="Color" error={errors.color?.message} hint="Pick a preset or enter a hex">
          <div className="flex flex-wrap gap-1.5">
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setValue('color', c, { shouldValidate: true })}
                className={
                  'h-8 w-8 rounded-md border-2 transition-all ' +
                  (color === c ? 'border-accent' : 'border-transparent hover:border-border-strong')
                }
                style={{ background: c }}
              />
            ))}
          </div>
          <Input className="mt-2" placeholder="#FF6B6B" invalid={!!errors.color} {...register('color')} />
        </Field>
        {name && (
          <div className="rounded-lg border border-border bg-white/[0.02] p-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Preview</p>
            <div className="mt-2">
              <TagChip tag={{ id: 'preview', name, color: color || null }} />
            </div>
          </div>
        )}
      </form>
    </Dialog>
  );
}
