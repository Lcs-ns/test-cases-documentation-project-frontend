import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Trash2, Clock, Play, StopCircle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Dialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { Select, Textarea } from '@/components/ui/Input';
import { PageLoader } from '@/components/ui/Spinner';
import { ResultBadge, RunStatusBadge, RunTypeBadge } from '@/components/ui/StatusBadges';
import { Empty } from '@/components/ui/Empty';
import { testRunsApi, toApiError } from '@/api';
import { formatDateTime, formatDuration, pct, timeAgo } from '@/lib/utils';
import { useForm } from 'react-hook-form';
import type { ResultStatus, RunStatus, TestRunResult } from '@/types/models';
import { cn } from '@/lib/utils';

export function TestRunDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [confirm, setConfirm] = useState(false);
  const [recording, setRecording] = useState<TestRunResult | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['run', id],
    queryFn: () => testRunsApi.get(id!),
    enabled: !!id,
  });

  const updateStatus = useMutation({
    mutationFn: (status: RunStatus) => {
      const patch: { status: RunStatus; startedAt?: string; finishedAt?: string } = { status };
      const now = new Date().toISOString();
      if (status === 'IN_PROGRESS' && !data?.startedAt) patch.startedAt = now;
      if (status === 'COMPLETED' || status === 'ABORTED') patch.finishedAt = now;
      return testRunsApi.update(id!, patch);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['run', id] });
      qc.invalidateQueries({ queryKey: ['runs'] });
      toast.success('Run status updated');
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const deleteMutation = useMutation({
    mutationFn: () => testRunsApi.remove(id!),
    onSuccess: () => {
      toast.success('Run deleted');
      qc.invalidateQueries({ queryKey: ['runs'] });
      navigate('/test-runs');
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  if (isLoading || !data) return <PageLoader />;

  const results = data.results ?? [];
  const passed = results.filter((r) => r.status === 'PASSED').length;
  const failed = results.filter((r) => r.status === 'FAILED').length;
  const blocked = results.filter((r) => r.status === 'BLOCKED').length;
  const skipped = results.filter((r) => r.status === 'SKIPPED').length;
  const pending = results.filter((r) => r.status === 'PENDING').length;
  const flaky = results.filter((r) => r.status === 'FLAKY').length;
  const completed = results.length - pending;
  const passRate = pct(passed, completed);

  return (
    <>
      <Link to="/test-runs" className="mb-3 inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary">
        <ArrowLeft className="h-3.5 w-3.5" />
        All runs
      </Link>

      <PageHeader
        kicker="Run"
        title={data.name}
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            <RunStatusBadge value={data.status} />
            <RunTypeBadge value={data.type} />
            {data.project && <Badge tone="accent">{data.project.key}</Badge>}
          </span>
        }
        actions={
          <>
            {data.status === 'PENDING' && (
              <Button
                leftIcon={<Play className="h-4 w-4" />}
                onClick={() => updateStatus.mutate('IN_PROGRESS')}
                loading={updateStatus.isPending}
              >
                Start run
              </Button>
            )}
            {data.status === 'IN_PROGRESS' && (
              <>
                <Button
                  variant="secondary"
                  leftIcon={<CheckCircle2 className="h-4 w-4" />}
                  onClick={() => updateStatus.mutate('COMPLETED')}
                  loading={updateStatus.isPending}
                >
                  Complete
                </Button>
                <Button
                  variant="ghost"
                  leftIcon={<StopCircle className="h-4 w-4" />}
                  onClick={() => updateStatus.mutate('ABORTED')}
                  loading={updateStatus.isPending}
                >
                  Abort
                </Button>
              </>
            )}
            <Button variant="danger" leftIcon={<Trash2 className="h-4 w-4" />} onClick={() => setConfirm(true)}>
              Delete
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {data.description && (
            <Card>
              <CardBody>
                <p className="whitespace-pre-wrap text-sm text-text-secondary">{data.description}</p>
              </CardBody>
            </Card>
          )}

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Results</div>
                  <h3 className="mt-1 text-base font-semibold tracking-tight">Per-case status</h3>
                </div>
                <span className="font-mono text-[10px] text-text-muted">
                  {results.length} cases · {completed} executed
                </span>
              </div>
            </CardHeader>
            <CardBody className="p-0">
              {results.length === 0 ? (
                <div className="p-5">
                  <Empty title="No cases attached" description="This run has no results to track." />
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {results.map((r) => (
                    <li
                      key={r.id}
                      className="flex items-start justify-between gap-3 p-4 transition-colors hover:bg-white/[0.02]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] text-text-muted">{r.testCase?.code}</span>
                          <Link
                            to={`/test-cases/${r.testCaseId}`}
                            className="truncate text-sm font-medium text-text-primary hover:text-accent"
                          >
                            {r.testCase?.title}
                          </Link>
                        </div>
                        <div className="mt-1 flex items-center gap-3 text-xs text-text-muted">
                          <ResultBadge value={r.status} />
                          {r.duration != null && (
                            <span className="font-mono">{formatDuration(r.duration)}</span>
                          )}
                          {r.executedAt && (
                            <span>Recorded {timeAgo(r.executedAt)}</span>
                          )}
                          {r.executor && <span>by {r.executor.name}</span>}
                        </div>
                        {r.errorMessage && (
                          <div className="mt-2 rounded-lg border border-status-red/25 bg-status-red/[0.06] p-2 font-mono text-[11px] text-status-red">
                            {r.errorMessage}
                          </div>
                        )}
                        {r.stackTrace && (
                          <details className="mt-1.5">
                            <summary className="cursor-pointer text-[11px] text-text-muted hover:text-text-secondary">
                              Stack trace
                            </summary>
                            <pre className="mt-1.5 max-h-48 overflow-auto rounded border border-border bg-bg/40 p-2 font-mono text-[10px] text-text-secondary">
{r.stackTrace}
                            </pre>
                          </details>
                        )}
                      </div>
                      <Button size="sm" variant="secondary" onClick={() => setRecording(r)}>
                        Record
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Health</div>
              <h3 className="mt-1 text-base font-semibold tracking-tight">Pass rate</h3>
            </CardHeader>
            <CardBody className="space-y-3">
              <div className="flex items-end gap-2">
                <span className="text-3xl font-semibold tracking-tight text-status-green">{passRate}%</span>
                <span className="pb-1 font-mono text-[10px] text-text-muted">
                  {passed}/{completed || '-'} executed
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Stat color="green" label="Passed" value={passed} />
                <Stat color="red" label="Failed" value={failed} />
                <Stat color="amber" label="Blocked" value={blocked} />
                <Stat color="violet" label="Flaky" value={flaky} />
                <Stat color="neutral" label="Skipped" value={skipped} />
                <Stat color="gray" label="Pending" value={pending} />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Timing</div>
            </CardHeader>
            <dl className="divide-y divide-border">
              <DLRow icon={<Clock className="h-3.5 w-3.5" />} label="Started" value={data.startedAt ? formatDateTime(data.startedAt) : '—'} />
              <DLRow icon={<Clock className="h-3.5 w-3.5" />} label="Finished" value={data.finishedAt ? formatDateTime(data.finishedAt) : '—'} />
              <DLRow label="Created" value={timeAgo(data.createdAt)} />
            </dl>
          </Card>
        </div>
      </div>

      {recording && (
        <RecordResultDialog
          open
          result={recording}
          onClose={() => setRecording(null)}
          runId={id!}
          onDone={() => {
            setRecording(null);
            qc.invalidateQueries({ queryKey: ['run', id] });
          }}
        />
      )}

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => deleteMutation.mutate()}
        title={`Delete this run?`}
        description="The run and all its results will be removed. This cannot be undone."
        confirmLabel="Delete run"
        destructive
        loading={deleteMutation.isPending}
      />
    </>
  );
}

const STAT_COLOR = {
  green: 'bg-status-green/10 text-status-green border-status-green/30',
  red: 'bg-status-red/10 text-status-red border-status-red/30',
  amber: 'bg-status-amber/10 text-status-amber border-status-amber/30',
  blue: 'bg-status-blue/10 text-status-blue border-status-blue/30',
  violet: 'bg-status-violet/10 text-status-violet border-status-violet/30',
  neutral: 'bg-white/[0.04] text-text-secondary border-border',
  gray: 'bg-white/[0.02] text-text-muted border-border',
};

function Stat({ color, label, value }: { color: keyof typeof STAT_COLOR; label: string; value: number }) {
  return (
    <div className={cn('rounded-lg border px-3 py-2', STAT_COLOR[color])}>
      <div className="font-mono text-[9px] uppercase tracking-[0.08em] opacity-80">{label}</div>
      <div className="text-base font-semibold">{value}</div>
    </div>
  );
}

function DLRow({ icon, label, value }: { icon?: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 py-2.5">
      <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
        {icon}
        {label}
      </dt>
      <dd className="text-right text-xs text-text-secondary">{value}</dd>
    </div>
  );
}

interface RecordValues {
  status: ResultStatus;
  duration?: number | string | null;
  errorMessage?: string;
  stackTrace?: string;
}

function RecordResultDialog({
  open,
  result,
  onClose,
  runId,
  onDone,
}: {
  open: boolean;
  result: TestRunResult;
  onClose: () => void;
  runId: string;
  onDone: () => void;
}) {
  const form = useForm<RecordValues>({
    defaultValues: {
      status: result.status === 'PENDING' ? 'PASSED' : result.status,
      duration: result.duration ?? '',
      errorMessage: result.errorMessage ?? '',
      stackTrace: result.stackTrace ?? '',
    },
  });

  const mutation = useMutation({
    mutationFn: (vals: RecordValues) =>
      testRunsApi.recordResult(runId, result.id, {
        status: vals.status,
        errorMessage: vals.errorMessage,
        stackTrace: vals.stackTrace,
        executedAt: new Date().toISOString(),
        duration: vals.duration ? Number(vals.duration) : undefined,
      }),
    onSuccess: () => {
      toast.success('Result recorded');
      onDone();
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Record result"
      description={`${result.testCase?.code} · ${result.testCase?.title}`}
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button onClick={form.handleSubmit((v) => mutation.mutate(v))} loading={mutation.isPending}>
            Save result
          </Button>
        </>
      }
    >
      <form className="space-y-4 p-5">
        <Field label="Status" required>
          <Select {...form.register('status')}>
            {(['PASSED', 'FAILED', 'BLOCKED', 'SKIPPED', 'FLAKY', 'PENDING'] as ResultStatus[]).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
        </Field>
        <Field label="Duration" hint="Milliseconds">
          <input
            type="number"
            min={0}
            placeholder="1500"
            {...form.register('duration')}
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          />
        </Field>
        <Field label="Error message" hint="Required for failed/blocked results">
          <Textarea rows={2} {...form.register('errorMessage')} />
        </Field>
        <Field label="Stack trace">
          <Textarea
            rows={4}
            className="font-mono text-[11px]"
            placeholder="Error: timeout exceeded&#10;  at ..."
            {...form.register('stackTrace')}
          />
        </Field>
      </form>
    </Dialog>
  );
}
