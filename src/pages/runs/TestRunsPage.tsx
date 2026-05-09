import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PlayCircle, Plus, FolderKanban, Search } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Field } from '@/components/ui/Field';
import { Empty } from '@/components/ui/Empty';
import { Dialog } from '@/components/ui/Dialog';
import { InlineLoader } from '@/components/ui/Spinner';
import { Pagination } from '@/components/ui/Pagination';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { RunStatusBadge, RunTypeBadge } from '@/components/ui/StatusBadges';
import { testCasesApi, testRunsApi, toApiError } from '@/api';
import { useDebounce } from '@/hooks/useDebounce';
import { useWorkspaceCtx } from '@/contexts/WorkspaceContext';
import type { RunStatus, RunType } from '@/types/models';
import { formatDateTime, timeAgo } from '@/lib/utils';

const schema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().max(1000).optional(),
  type: z.enum(['MANUAL', 'AUTOMATED', 'MIXED']),
  testCaseIds: z.array(z.string().uuid()).min(1, 'Pick at least one test case'),
});
type FormValues = z.infer<typeof schema>;

export function TestRunsPage() {
  const { activeProject } = useWorkspaceCtx();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<RunStatus | ''>('');
  const [type, setType] = useState<RunType | ''>('');
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['runs', { projectId: activeProject?.id, status, type, page }],
    queryFn: () =>
      testRunsApi.list({
        projectId: activeProject?.id,
        status: status || undefined,
        type: type || undefined,
        page,
        limit: 20,
      }),
    enabled: !!activeProject,
  });

  const createMutation = useMutation({
    mutationFn: (input: FormValues) =>
      testRunsApi.create({ projectId: activeProject!.id, ...input }),
    onSuccess: (created) => {
      toast.success('Run created');
      qc.invalidateQueries({ queryKey: ['runs'] });
      setOpen(false);
      navigate(`/test-runs/${created.id}`);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  if (!activeProject) {
    return (
      <>
        <PageHeader kicker="Execution" title="Test Runs" />
        <Empty
          icon={<FolderKanban className="h-5 w-5" />}
          title="Pick a project"
          description="Test runs are scoped to a project."
          action={<Link to="/projects"><Button>Browse projects</Button></Link>}
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        kicker={activeProject.key}
        title="Test Runs"
        subtitle="Track manual and automated execution sessions and per-case results."
        actions={
          <Button onClick={() => setOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
            New run
          </Button>
        }
      />

      <Card className="mb-4 p-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Select value={status} onChange={(e) => { setPage(1); setStatus(e.target.value as RunStatus | ''); }}>
            <option value="">Any status</option>
            {(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'ABORTED'] as RunStatus[]).map((s) => (
              <option key={s} value={s}>{s.replace('_', ' ')}</option>
            ))}
          </Select>
          <Select value={type} onChange={(e) => { setPage(1); setType(e.target.value as RunType | ''); }}>
            <option value="">Any type</option>
            {(['MANUAL', 'AUTOMATED', 'MIXED'] as RunType[]).map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </Select>
        </div>
      </Card>

      {isLoading ? (
        <InlineLoader />
      ) : data && data.data.length > 0 ? (
        <>
          <Table>
            <THead>
              <TR>
                <TH>Run</TH>
                <TH>Type</TH>
                <TH>Status</TH>
                <TH>Cases</TH>
                <TH>Started</TH>
                <TH>Created</TH>
              </TR>
            </THead>
            <TBody>
              {data.data.map((r) => (
                <TR key={r.id} className="cursor-pointer" onClick={() => navigate(`/test-runs/${r.id}`)}>
                  <TD>
                    <p className="font-medium text-text-primary">{r.name}</p>
                    {r.description && (
                      <p className="line-clamp-1 text-xs text-text-muted">{r.description}</p>
                    )}
                  </TD>
                  <TD><RunTypeBadge value={r.type} /></TD>
                  <TD><RunStatusBadge value={r.status} /></TD>
                  <TD className="font-mono text-xs text-text-secondary">{r._count?.results ?? 0}</TD>
                  <TD className="text-xs text-text-secondary">
                    {r.startedAt ? formatDateTime(r.startedAt) : <span className="text-text-muted">—</span>}
                  </TD>
                  <TD className="text-xs text-text-muted">{timeAgo(r.createdAt)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
          <div className="mt-4">
            <Pagination meta={data.meta} onPage={setPage} />
          </div>
        </>
      ) : (
        <Empty
          icon={<PlayCircle className="h-5 w-5" />}
          title="No test runs yet"
          description="Create a run to start executing test cases."
          action={
            <Button onClick={() => setOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
              New run
            </Button>
          }
        />
      )}

      {open && (
        <CreateRunDialog
          open
          onClose={() => setOpen(false)}
          projectId={activeProject.id}
          onSubmit={(vals) => createMutation.mutate(vals)}
          loading={createMutation.isPending}
        />
      )}
    </>
  );
}

function CreateRunDialog({
  open,
  onClose,
  projectId,
  onSubmit,
  loading,
}: {
  open: boolean;
  onClose: () => void;
  projectId: string;
  onSubmit: (values: FormValues) => void;
  loading?: boolean;
}) {
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search, 250);
  const cases = useQuery({
    queryKey: ['cases-picker', projectId, debounced],
    queryFn: () => testCasesApi.list({ projectId, search: debounced || undefined, limit: 50 }),
    enabled: open,
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'MANUAL', testCaseIds: [] },
  });
  const selected = watch('testCaseIds') ?? [];

  const toggle = (id: string) => {
    setValue(
      'testCaseIds',
      selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id],
      { shouldValidate: true },
    );
  };
  const selectAll = () => {
    setValue('testCaseIds', cases.data?.data.map((c) => c.id) ?? [], { shouldValidate: true });
  };
  const clearAll = () => setValue('testCaseIds', [], { shouldValidate: true });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="New test run"
      description="Pick the cases to include. You can record results once the run is created."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={loading} disabled={!selected.length}>
            Create run · {selected.length} case{selected.length === 1 ? '' : 's'}
          </Button>
        </>
      }
    >
      <form className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2">
        <Field label="Run name" error={errors.name?.message} required>
          <Input invalid={!!errors.name} placeholder="Sprint 14 regression" {...register('name')} />
        </Field>
        <Field label="Type">
          <Select {...register('type')}>
            <option value="MANUAL">Manual</option>
            <option value="AUTOMATED">Automated</option>
            <option value="MIXED">Mixed</option>
          </Select>
        </Field>
        <div className="md:col-span-2">
          <Field label="Description">
            <Textarea rows={2} placeholder="What's covered, what to watch for…" {...register('description')} />
          </Field>
        </div>

        <div className="md:col-span-2">
          <Field
            label={`Cases · ${selected.length} selected`}
            error={errors.testCaseIds?.message}
            required
          >
            <div className="rounded-lg border border-border bg-white/[0.02]">
              <div className="flex items-center gap-2 border-b border-border p-2">
                <Input
                  placeholder="Search cases…"
                  leftIcon={<Search className="h-4 w-4" />}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-8"
                />
                <Button type="button" size="sm" variant="ghost" onClick={selectAll}>
                  All
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={clearAll}>
                  None
                </Button>
              </div>
              <div className="max-h-[300px] overflow-y-auto p-1">
                {cases.isLoading ? (
                  <div className="p-3 text-xs text-text-muted">Loading…</div>
                ) : !cases.data || cases.data.data.length === 0 ? (
                  <div className="p-3 text-xs text-text-muted">No cases found</div>
                ) : (
                  cases.data.data.map((c) => {
                    const checked = selected.includes(c.id);
                    return (
                      <label
                        key={c.id}
                        className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 hover:bg-white/[0.03]"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggle(c.id)}
                          className="h-3.5 w-3.5 accent-[#00d9d9]"
                        />
                        <span className="font-mono text-[11px] text-text-muted">{c.code}</span>
                        <span className="flex-1 truncate text-sm">{c.title}</span>
                      </label>
                    );
                  })
                )}
              </div>
            </div>
          </Field>
        </div>
      </form>
    </Dialog>
  );
}
