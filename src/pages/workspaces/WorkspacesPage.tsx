import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building2, Plus, Search, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Field } from '@/components/ui/Field';
import { Card } from '@/components/ui/Card';
import { Empty } from '@/components/ui/Empty';
import { Dialog } from '@/components/ui/Dialog';
import { InlineLoader } from '@/components/ui/Spinner';
import { Pagination } from '@/components/ui/Pagination';
import { workspacesApi, toApiError } from '@/api';
import { timeAgo } from '@/lib/utils';
import { useDebounce } from '@/hooks/useDebounce';

const schema = z.object({
  name: z.string().min(2, 'At least 2 characters'),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers, hyphens'),
  description: z.string().max(500).optional(),
});
type FormValues = z.infer<typeof schema>;

export function WorkspacesPage() {
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search, 250);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['workspaces', { search: debounced, page }],
    queryFn: () => workspacesApi.list({ search: debounced, page, limit: 20 }),
  });

  const createMutation = useMutation({
    mutationFn: (input: FormValues) => workspacesApi.create(input),
    onSuccess: () => {
      toast.success('Workspace created');
      qc.invalidateQueries({ queryKey: ['workspaces'] });
      setOpen(false);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  return (
    <>
      <PageHeader
        kicker="Org"
        title="Workspaces"
        subtitle="Group projects, members, and access by team or product line."
        actions={
          <Button onClick={() => setOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
            New workspace
          </Button>
        }
      />

      <div className="mb-4">
        <Input
          placeholder="Search workspaces…"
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.data.map((w) => (
            <Card
              key={w.id}
              className="group cursor-pointer transition-all hover:border-border-strong"
              onClick={() => navigate(`/workspaces/${w.id}`)}
            >
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-accent/10 text-accent">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                </div>
                <div className="mt-4">
                  <h3 className="text-base font-semibold tracking-tight">{w.name}</h3>
                  <p className="mt-0.5 font-mono text-[11px] text-text-muted">/{w.slug}</p>
                  {w.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-text-secondary">{w.description}</p>
                  )}
                </div>
                <div className="mt-4 flex items-center gap-3 border-t border-border pt-3 text-xs text-text-muted">
                  <span>Created {timeAgo(w.createdAt)}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Empty
          icon={<Building2 className="h-5 w-5" />}
          title="No workspaces yet"
          description="Create a workspace to organize your projects and team."
          action={
            <Button onClick={() => setOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
              New workspace
            </Button>
          }
        />
      )}

      <div className="mt-6">
        <Pagination meta={data?.meta} onPage={setPage} />
      </div>

      <WorkspaceFormDialog
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={(values) => createMutation.mutate(values)}
        loading={createMutation.isPending}
      />
    </>
  );
}

function WorkspaceFormDialog({
  open,
  onClose,
  onSubmit,
  loading,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: FormValues) => void;
  loading?: boolean;
}) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const name = watch('name');
  const slug = watch('slug');
  const slugDirty = !!slug;
  // auto-fill slug from name
  if (name && !slugDirty) {
    const generated = name
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50);
    if (generated && generated !== slug) {
      setValue('slug', generated);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={() => {
        onClose();
        reset();
      }}
      title="New workspace"
      description="A workspace groups projects and members."
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={() => { onClose(); reset(); }} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit((vals) => {
              onSubmit(vals);
              reset();
            })}
            loading={loading}
          >
            Create workspace
          </Button>
        </>
      }
    >
      <form className="space-y-4 p-5" onSubmit={handleSubmit(onSubmit)}>
        <Field label="Name" error={errors.name?.message} required>
          <Input placeholder="Acme Corp" invalid={!!errors.name} {...register('name')} />
        </Field>
        <Field label="Slug" error={errors.slug?.message} hint="Used in URLs and references" required>
          <Input placeholder="acme-corp" invalid={!!errors.slug} {...register('slug')} />
        </Field>
        <Field label="Description" error={errors.description?.message}>
          <Textarea placeholder="Optional context for this workspace" {...register('description')} />
        </Field>
      </form>
    </Dialog>
  );
}
