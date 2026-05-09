import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Bot,
  Check,
  Clock,
  Edit3,
  ExternalLink,
  GitBranch,
  Layers,
  Link2,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { PageLoader } from '@/components/ui/Spinner';
import { PriorityBadge, StatusBadge } from '@/components/ui/StatusBadges';
import { TagChip } from '@/components/common/TagChip';
import { CommentsSection } from '@/components/common/CommentsSection';
import { AttachmentsSection } from '@/components/common/AttachmentsSection';
import { AutomationMappingsSection } from '@/components/common/AutomationMappingsSection';
import { testCasesApi, toApiError } from '@/api';
import { formatDateTime, timeAgo } from '@/lib/utils';

export function TestCaseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [confirm, setConfirm] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['test-case', id],
    queryFn: () => testCasesApi.get(id!),
    enabled: !!id,
  });

  const deleteMutation = useMutation({
    mutationFn: () => testCasesApi.remove(id!),
    onSuccess: () => {
      toast.success('Test case deleted');
      qc.invalidateQueries({ queryKey: ['test-cases'] });
      navigate('/test-cases');
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  if (isLoading || !data) return <PageLoader />;

  return (
    <>
      <Link
        to="/test-cases"
        className="mb-3 inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All test cases
      </Link>

      <PageHeader
        kicker={data.code}
        title={data.title}
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            <StatusBadge value={data.status} />
            <PriorityBadge value={data.priority} />
            {(data.automationMappings?.length ?? 0) > 0 && (
              <Badge tone="accent" dot>
                <Bot className="h-2.5 w-2.5" /> Automated
              </Badge>
            )}
            {data.tags?.map((t) => <TagChip key={t.tagId} tag={t.tag} />)}
          </span>
        }
        actions={
          <>
            <Button
              variant="secondary"
              leftIcon={<Edit3 className="h-4 w-4" />}
              onClick={() => navigate(`/test-cases/${id}/edit`)}
            >
              Edit
            </Button>
            <Button
              variant="danger"
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={() => setConfirm(true)}
            >
              Delete
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {data.description && (
            <Card>
              <CardHeader>
                <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
                  Description
                </div>
              </CardHeader>
              <CardBody>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-text-secondary">{data.description}</p>
              </CardBody>
            </Card>
          )}

          {data.preconditions && (
            <Card>
              <CardHeader>
                <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
                  Preconditions
                </div>
              </CardHeader>
              <CardBody>
                <ul className="space-y-2">
                  {data.preconditions.split('\n').filter(Boolean).map((line, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm text-text-secondary">
                      <span className="h-2 w-2 rounded-full bg-accent/60 shadow-[0_0_0_3px_rgba(0,217,217,0.15)]" />
                      {line}
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          )}

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
                  Execution steps
                </div>
                <span className="font-mono text-[10px] text-text-muted">
                  {data.steps?.length ?? 0} step{(data.steps?.length ?? 0) === 1 ? '' : 's'}
                </span>
              </div>
            </CardHeader>
            <CardBody>
              {!data.steps || data.steps.length === 0 ? (
                <p className="text-sm text-text-muted">No steps defined.</p>
              ) : (
                <ol className="space-y-3">
                  {data.steps.map((s, idx) => (
                    <li
                      key={s.id}
                      className="grid grid-cols-[28px_1fr] gap-3 rounded-xl border border-border bg-white/[0.02] p-3"
                    >
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-accent/10 font-mono text-[11px] font-semibold text-accent">
                        {idx + 1}
                      </span>
                      <div className="space-y-1.5">
                        <p className="text-sm font-semibold text-text-primary">{s.action}</p>
                        {s.data && (
                          <div className="flex items-start gap-2">
                            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-text-muted pt-0.5">
                              Input
                            </span>
                            <span className="font-mono text-[11px] text-text-secondary">{s.data}</span>
                          </div>
                        )}
                        {s.expectedResult && (
                          <div className="flex items-start gap-2">
                            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-text-muted pt-0.5">
                              Expect
                            </span>
                            <span className="text-xs text-text-secondary">{s.expectedResult}</span>
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </CardBody>
          </Card>

          {data.expectedResult && (
            <Card>
              <CardHeader>
                <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
                  Expected result — acceptance criteria
                </div>
              </CardHeader>
              <CardBody>
                <div className="flex items-start gap-3 rounded-xl border border-status-green/25 bg-status-green/[0.06] p-3">
                  <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-status-green/20">
                    <Check className="h-3 w-3 text-status-green" />
                  </span>
                  <p className="whitespace-pre-wrap text-sm text-text-secondary">{data.expectedResult}</p>
                </div>
              </CardBody>
            </Card>
          )}

          <AutomationMappingsSection testCaseId={data.id} projectId={data.projectId} />

          <CommentsSection testCaseId={data.id} />

          <AttachmentsSection testCaseId={data.id} />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
                Metadata
              </div>
            </CardHeader>
            <dl className="divide-y divide-border">
              <DLRow
                icon={<Layers className="h-3.5 w-3.5" />}
                label="Suite"
                value={data.suite?.name ?? <span className="text-text-muted">—</span>}
              />
              <DLRow
                icon={<UserIcon className="h-3.5 w-3.5" />}
                label="Owner"
                value={data.owner?.name ?? <span className="text-text-muted">unassigned</span>}
              />
              <DLRow
                icon={<Clock className="h-3.5 w-3.5" />}
                label="Estimated"
                value={data.estimatedTime ? `${data.estimatedTime} min` : <span className="text-text-muted">—</span>}
              />
              <DLRow
                icon={<GitBranch className="h-3.5 w-3.5" />}
                label="Project"
                value={
                  data.project ? (
                    <Link to={`/projects/${data.project.id}`} className="inline-flex items-center gap-1.5 hover:text-accent">
                      <Badge tone="accent">{data.project.key}</Badge>
                      <span className="text-xs">{data.project.name}</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  ) : (
                    <span className="text-text-muted">—</span>
                  )
                }
              />
              <DLRow icon={<Link2 className="h-3.5 w-3.5" />} label="Code" value={<span className="font-mono text-[11px]">{data.code}</span>} />
              <DLRow label="Created" value={<span className="text-xs text-text-secondary">{formatDateTime(data.createdAt)}</span>} />
              <DLRow label="Updated" value={<span className="text-xs text-text-secondary">{timeAgo(data.updatedAt)}</span>} />
            </dl>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => deleteMutation.mutate()}
        title={`Delete "${data.code}"?`}
        description="This will remove the case along with its steps, comments, and attachments. Cannot be undone."
        confirmLabel="Delete case"
        destructive
        loading={deleteMutation.isPending}
      />
    </>
  );
}

function DLRow({ icon, label, value }: { icon?: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 py-2.5">
      <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
        {icon}
        {label}
      </dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}
