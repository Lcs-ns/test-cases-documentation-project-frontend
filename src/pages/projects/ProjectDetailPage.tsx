import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { ArrowLeft, FolderKanban, Layers, ListChecks, PlayCircle, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Field } from '@/components/ui/Field';
import { Input, Textarea } from '@/components/ui/Input';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { PageLoader } from '@/components/ui/Spinner';
import { projectsApi, testCasesApi, testRunsApi, testSuitesApi, toApiError } from '@/api';
import { timeAgo } from '@/lib/utils';
import { useWorkspaceCtx } from '@/contexts/WorkspaceContext';

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { setActiveProject } = useWorkspaceCtx();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectsApi.get(id!),
    enabled: !!id,
  });

  const cases = useQuery({
    queryKey: ['project-cases', id],
    queryFn: () => testCasesApi.list({ projectId: id!, limit: 1 }),
    enabled: !!id,
  });
  const suites = useQuery({
    queryKey: ['project-suites', id],
    queryFn: () => testSuitesApi.list({ projectId: id!, limit: 1 }),
    enabled: !!id,
  });
  const runs = useQuery({
    queryKey: ['project-runs', id],
    queryFn: () => testRunsApi.list({ projectId: id!, limit: 1 }),
    enabled: !!id,
  });

  const form = useForm<{ name: string; description?: string }>({
    values: data ? { name: data.name, description: data.description ?? '' } : undefined,
  });

  const updateMutation = useMutation({
    mutationFn: (input: { name: string; description?: string }) => projectsApi.update(id!, input),
    onSuccess: () => {
      toast.success('Project updated');
      qc.invalidateQueries({ queryKey: ['project', id] });
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const deleteMutation = useMutation({
    mutationFn: () => projectsApi.remove(id!),
    onSuccess: () => {
      toast.success('Project deleted');
      qc.invalidateQueries({ queryKey: ['projects'] });
      navigate('/projects');
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  if (isLoading || !data) return <PageLoader />;

  return (
    <>
      <Link to="/projects" className="mb-3 inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary">
        <ArrowLeft className="h-3.5 w-3.5" />
        All projects
      </Link>

      <PageHeader
        kicker={<>{data.key}</>}
        title={data.name}
        subtitle={data.description ?? 'Project overview, suites, cases, and runs.'}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setActiveProject(data.id);
                navigate('/test-cases');
              }}
            >
              Open test cases
            </Button>
            <Button variant="danger" onClick={() => setConfirmDelete(true)} leftIcon={<Trash2 className="h-4 w-4" />}>
              Delete
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <CountTile
          icon={<Layers className="h-4 w-4" />}
          label="Test suites"
          count={suites.data?.meta.total ?? 0}
          onClick={() => navigate('/test-suites')}
        />
        <CountTile
          icon={<ListChecks className="h-4 w-4" />}
          label="Test cases"
          count={cases.data?.meta.total ?? 0}
          onClick={() => navigate('/test-cases')}
        />
        <CountTile
          icon={<PlayCircle className="h-4 w-4" />}
          label="Test runs"
          count={runs.data?.meta.total ?? 0}
          onClick={() => navigate('/test-runs')}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="border-b border-border p-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Settings</div>
            <h3 className="mt-1 text-base font-semibold tracking-tight">General</h3>
          </div>
          <form
            className="space-y-4 p-5"
            onSubmit={form.handleSubmit((vals) => updateMutation.mutate(vals))}
          >
            <Field label="Name" required>
              <Input {...form.register('name', { required: true })} />
            </Field>
            <Field label="Description">
              <Textarea {...form.register('description')} />
            </Field>
            <div className="flex justify-end">
              <Button type="submit" leftIcon={<Save className="h-4 w-4" />} loading={updateMutation.isPending}>
                Save
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <div className="border-b border-border p-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Metadata</div>
            <h3 className="mt-1 text-base font-semibold tracking-tight">Details</h3>
          </div>
          <dl className="divide-y divide-border">
            <DLRow label="Project ID" value={<span className="font-mono text-[11px]">{data.id}</span>} />
            <DLRow label="Key" value={<Badge tone="accent">{data.key}</Badge>} />
            <DLRow label="Status" value={<Badge tone={data.isActive ? 'green' : 'gray'} dot>{data.isActive ? 'Active' : 'Inactive'}</Badge>} />
            <DLRow label="Created" value={<span className="text-xs text-text-secondary">{timeAgo(data.createdAt)}</span>} />
            <DLRow label="Updated" value={<span className="text-xs text-text-secondary">{timeAgo(data.updatedAt)}</span>} />
          </dl>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => deleteMutation.mutate()}
        title="Delete this project?"
        description="All suites, cases, runs, and automation in it will be removed. This cannot be undone."
        confirmLabel="Delete project"
        destructive
        loading={deleteMutation.isPending}
      />
    </>
  );
}

function CountTile({
  icon,
  label,
  count,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  count: number;
  onClick?: () => void;
}) {
  return (
    <Card
      className="cursor-pointer transition-all hover:border-border-strong"
      onClick={onClick}
    >
      <div className="flex items-center gap-3 p-4">
        <span className="grid h-9 w-9 place-items-center rounded-md bg-accent/10 text-accent">{icon}</span>
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">{label}</div>
          <div className="text-xl font-semibold tracking-tight">{count}</div>
        </div>
      </div>
    </Card>
  );
}

function DLRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 py-3">
      <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}
