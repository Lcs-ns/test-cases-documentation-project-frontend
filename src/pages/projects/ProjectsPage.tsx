import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FolderKanban, Plus, Search, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Field } from '@/components/ui/Field';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Empty } from '@/components/ui/Empty';
import { Dialog } from '@/components/ui/Dialog';
import { InlineLoader } from '@/components/ui/Spinner';
import { Pagination } from '@/components/ui/Pagination';
import { projectsApi, toApiError } from '@/api';
import { timeAgo } from '@/lib/utils';
import { useDebounce } from '@/hooks/useDebounce';
import { useWorkspaceCtx } from '@/contexts/WorkspaceContext';

const schema = z.object({
  workspaceId: z.string().uuid('Pick a workspace'),
  name: z.string().min(2),
  key: z.string().min(2).regex(/^[A-Z0-9]+$/, 'Uppercase letters and numbers only'),
  description: z.string().max(500).optional(),
});
type FormValues = z.infer<typeof schema>;

export function ProjectsPage() {
  const { workspaces, activeWorkspace, setActiveProject } = useWorkspaceCtx();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search, 250);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [scope, setScope] = useState<string>(activeWorkspace?.id ?? '');

  const { data, isLoading } = useQuery({
    queryKey: ['projects', { search: debounced, page, scope }],
    queryFn: () =>
      projectsApi.list({
        workspaceId: scope || undefined,
        search: debounced,
        page,
        limit: 20,
      }),
  });

  const createMutation = useMutation({
    mutationFn: (input: FormValues) => projectsApi.create(input),
    onSuccess: (created) => {
      toast.success('Project created');
      qc.invalidateQueries({ queryKey: ['projects'] });
      setActiveProject(created.id);
      setOpen(false);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  return (
    <>
      <PageHeader
        kicker="Library"
        title="Projects"
        subtitle="Each project owns its own test cases, suites, and runs."
        actions={
          <Button onClick={() => setOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
            New project
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Input
          placeholder="Search projects…"
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
          leftIcon={<Search className="h-4 w-4" />}
          className="max-w-sm"
        />
        <Select
          value={scope}
          onChange={(e) => {
            setScope(e.target.value);
            setPage(1);
          }}
          className="max-w-[220px]"
        >
          <option value="">All workspaces</option>
          {workspaces.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </Select>
      </div>

      {isLoading ? (
        <InlineLoader />
      ) : data && data.data.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.data.map((p) => (
            <Card
              key={p.id}
              className="group cursor-pointer transition-all hover:border-border-strong"
              onClick={() => {
                setActiveProject(p.id);
                navigate(`/projects/${p.id}`);
              }}
            >
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-accent/10 text-accent">
                    <FolderKanban className="h-5 w-5" />
                  </div>
                  <Badge tone="accent">{p.key}</Badge>
                </div>
                <div className="mt-4">
                  <h3 className="text-base font-semibold tracking-tight">{p.name}</h3>
                  {p.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-text-secondary">{p.description}</p>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-text-muted">
                  <span>Created {timeAgo(p.createdAt)}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Empty
          icon={<FolderKanban className="h-5 w-5" />}
          title="No projects yet"
          description="Create a project to start adding test suites and cases."
          action={
            <Button onClick={() => setOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
              New project
            </Button>
          }
        />
      )}

      <div className="mt-6">
        <Pagination meta={data?.meta} onPage={setPage} />
      </div>

      <ProjectFormDialog
        open={open}
        onClose={() => setOpen(false)}
        defaultWorkspace={activeWorkspace?.id}
        workspaces={workspaces}
        onSubmit={(values) => createMutation.mutate(values)}
        loading={createMutation.isPending}
      />
    </>
  );
}

function ProjectFormDialog({
  open,
  onClose,
  defaultWorkspace,
  workspaces,
  onSubmit,
  loading,
}: {
  open: boolean;
  onClose: () => void;
  defaultWorkspace?: string;
  workspaces: { id: string; name: string }[];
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
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { workspaceId: defaultWorkspace ?? '' },
  });

  const name = watch('name');
  const key = watch('key');
  if (name && !key) {
    const generated = name
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '')
      .slice(0, 6);
    if (generated) setValue('key', generated);
  }

  return (
    <Dialog
      open={open}
      onClose={() => {
        onClose();
        reset();
      }}
      title="New project"
      description="A project owns its test cases, suites, and runs."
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
            Create project
          </Button>
        </>
      }
    >
      <form className="space-y-4 p-5">
        <Field label="Workspace" error={errors.workspaceId?.message} required>
          <Select invalid={!!errors.workspaceId} {...register('workspaceId')}>
            <option value="">— pick a workspace —</option>
            {workspaces.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </Select>
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <Field label="Name" error={errors.name?.message} required>
              <Input invalid={!!errors.name} placeholder="Test Cases Project" {...register('name')} />
            </Field>
          </div>
          <Field label="Key" error={errors.key?.message} required hint="Used in case codes">
            <Input invalid={!!errors.key} placeholder="TC" {...register('key')} />
          </Field>
        </div>
        <Field label="Description" error={errors.description?.message}>
          <Textarea placeholder="What is this project for?" {...register('description')} />
        </Field>
      </form>
    </Dialog>
  );
}
