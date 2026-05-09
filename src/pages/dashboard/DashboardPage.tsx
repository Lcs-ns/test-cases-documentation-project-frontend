import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  Bot,
  ListChecks,
  PlayCircle,
  Layers,
  AlertTriangle,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Empty } from '@/components/ui/Empty';
import { InlineLoader } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
  PriorityBadge,
  ResultBadge,
  RunStatusBadge,
  RunTypeBadge,
  StatusBadge,
} from '@/components/ui/StatusBadges';
import { useWorkspaceCtx } from '@/contexts/WorkspaceContext';
import { testCasesApi, testRunsApi, automationApi } from '@/api';
import { cn, pct, timeAgo } from '@/lib/utils';

export function DashboardPage() {
  const { activeProject, activeWorkspace } = useWorkspaceCtx();

  if (!activeProject) {
    return (
      <>
        <PageHeader kicker="Overview" title="Dashboard" subtitle="Pick a project to see metrics." />
        <Empty
          icon={<Layers className="h-5 w-5" />}
          title="No active project"
          description={
            activeWorkspace
              ? 'Create or pick a project from the workspace switcher.'
              : 'Create a workspace to get started.'
          }
          action={
            <Link to={activeWorkspace ? '/projects' : '/workspaces'}>
              <Button rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                {activeWorkspace ? 'Go to projects' : 'Go to workspaces'}
              </Button>
            </Link>
          }
        />
      </>
    );
  }

  const projectId = activeProject.id;

  const casesAll = useQuery({
    queryKey: ['cases-stats', projectId],
    queryFn: () => testCasesApi.list({ projectId, limit: 100 }),
  });
  const casesActive = useQuery({
    queryKey: ['cases-stats', projectId, 'active'],
    queryFn: () => testCasesApi.list({ projectId, limit: 1, status: 'ACTIVE' }),
  });
  const runs = useQuery({
    queryKey: ['runs-recent', projectId],
    queryFn: () => testRunsApi.list({ projectId, limit: 5 }),
  });
  const targets = useQuery({
    queryKey: ['automation-targets', projectId],
    queryFn: () => automationApi.listTargets({ projectId, limit: 5 }),
  });

  const total = casesAll.data?.meta.total ?? 0;
  const active = casesActive.data?.meta.total ?? 0;
  const cases = casesAll.data?.data ?? [];
  const automated = cases.filter((c) => (c._count?.automationMappings ?? 0) > 0).length;
  const automationCoverage = pct(automated, cases.length);

  const recent = (runs.data?.data ?? []).slice(0, 5);

  return (
    <>
      <PageHeader
        kicker={activeWorkspace?.name ?? 'Overview'}
        title={
          <>
            <span className="font-mono text-accent">{activeProject.key}</span>{' '}
            <span className="text-text-secondary">·</span> {activeProject.name}
          </>
        }
        subtitle={activeProject.description ?? 'Test cases, automation coverage, and execution health for this project.'}
        actions={
          <Link to="/test-cases">
            <Button variant="secondary" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
              View test cases
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          kicker="Total"
          icon={<ListChecks className="h-4 w-4" />}
          label="Test cases"
          value={total}
          loading={casesAll.isLoading}
        />
        <MetricCard
          kicker="Active"
          icon={<CheckCircle2 className="h-4 w-4" />}
          label="Ready to run"
          value={active}
          tone="green"
          loading={casesActive.isLoading}
        />
        <MetricCard
          kicker="Automation"
          icon={<Bot className="h-4 w-4" />}
          label="Automated coverage"
          value={`${automationCoverage}%`}
          subValue={`${automated} of ${cases.length}`}
          tone="accent"
          loading={casesAll.isLoading}
        />
        <MetricCard
          kicker="Targets"
          icon={<Layers className="h-4 w-4" />}
          label="Automation targets"
          value={targets.data?.meta.total ?? 0}
          loading={targets.isLoading}
        />
      </div>

      {/* Coverage breakdown + recent runs */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between gap-3 border-b border-border p-5">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
                Recent runs
              </div>
              <h3 className="mt-1 text-base font-semibold tracking-tight">Latest executions</h3>
            </div>
            <Link to="/test-runs">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                See all
              </Button>
            </Link>
          </div>
          <div className="divide-y divide-border">
            {runs.isLoading ? (
              <InlineLoader />
            ) : recent.length === 0 ? (
              <div className="p-5">
                <Empty
                  icon={<PlayCircle className="h-5 w-5" />}
                  title="No runs yet"
                  description="Create a test run to start tracking executions."
                  action={
                    <Link to="/test-runs">
                      <Button rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>New run</Button>
                    </Link>
                  }
                />
              </div>
            ) : (
              recent.map((r) => (
                <Link
                  key={r.id}
                  to={`/test-runs/${r.id}`}
                  className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-white/[0.02]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-text-primary">{r.name}</span>
                      <RunTypeBadge value={r.type} />
                    </div>
                    <p className="mt-0.5 text-xs text-text-muted">
                      <span className="font-mono">{r._count?.results ?? 0}</span> cases · created{' '}
                      {timeAgo(r.createdAt)}
                    </p>
                  </div>
                  <RunStatusBadge value={r.status} />
                </Link>
              ))
            )}
          </div>
        </Card>

        <Card>
          <div className="border-b border-border p-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
              Coverage
            </div>
            <h3 className="mt-1 text-base font-semibold tracking-tight">Status mix</h3>
          </div>
          <div className="space-y-3 p-5">
            <CoverageBar label="Active" tone="green" count={cases.filter((c) => c.status === 'ACTIVE').length} total={cases.length} />
            <CoverageBar label="Draft" tone="gray" count={cases.filter((c) => c.status === 'DRAFT').length} total={cases.length} />
            <CoverageBar label="Deprecated" tone="amber" count={cases.filter((c) => c.status === 'DEPRECATED').length} total={cases.length} />
            <CoverageBar label="Archived" tone="neutral" count={cases.filter((c) => c.status === 'ARCHIVED').length} total={cases.length} />
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">High priority</div>
                <div className="mt-1 text-lg font-semibold">
                  {cases.filter((c) => c.priority === 'HIGH' || c.priority === 'CRITICAL').length}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Without automation</div>
                <div className="mt-1 text-lg font-semibold text-status-amber">
                  {cases.length - automated}
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Cases needing attention */}
      <div className="mt-6">
        <Card>
          <div className="flex items-center justify-between border-b border-border p-5">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
                Needs attention
              </div>
              <h3 className="mt-1 text-base font-semibold tracking-tight">
                Active high-priority cases without automation
              </h3>
            </div>
            <Link to="/test-cases">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                View all
              </Button>
            </Link>
          </div>
          <div className="divide-y divide-border">
            {casesAll.isLoading ? (
              <InlineLoader />
            ) : (() => {
              const needs = cases
                .filter(
                  (c) =>
                    c.status === 'ACTIVE' &&
                    (c.priority === 'HIGH' || c.priority === 'CRITICAL') &&
                    (c._count?.automationMappings ?? 0) === 0,
                )
                .slice(0, 5);
              if (needs.length === 0) {
                return (
                  <div className="p-5">
                    <Empty
                      icon={<CheckCircle2 className="h-5 w-5" />}
                      title="All caught up"
                      description="No high-priority active cases without automation."
                    />
                  </div>
                );
              }
              return needs.map((c) => (
                <Link
                  key={c.id}
                  to={`/test-cases/${c.id}`}
                  className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-white/[0.02]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-text-muted">{c.code}</span>
                      <span className="truncate text-sm font-medium text-text-primary">{c.title}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <StatusBadge value={c.status} />
                      <PriorityBadge value={c.priority} />
                      <Badge tone="amber" dot>
                        <AlertTriangle className="h-2.5 w-2.5" /> No automation
                      </Badge>
                    </div>
                  </div>
                </Link>
              ));
            })()}
          </div>
        </Card>
      </div>
    </>
  );
}

function MetricCard({
  kicker,
  icon,
  label,
  value,
  subValue,
  tone = 'neutral',
  loading,
}: {
  kicker: string;
  icon: React.ReactNode;
  label: string;
  value: number | string;
  subValue?: string;
  tone?: 'neutral' | 'accent' | 'green';
  loading?: boolean;
}) {
  const TONE = {
    neutral: 'bg-white/[0.04] text-text-secondary',
    accent: 'bg-accent/10 text-accent',
    green: 'bg-status-green/15 text-status-green',
  }[tone];
  return (
    <Card>
      <div className="p-5">
        <div className="flex items-center justify-between">
          <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
            {kicker}
          </div>
          <span className={cn('grid h-7 w-7 place-items-center rounded-md', TONE)}>{icon}</span>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-semibold tracking-tight">{loading ? '—' : value}</div>
          <div className="mt-1 text-xs text-text-secondary">
            {label}
            {subValue && <span className="ml-2 font-mono text-[10px] text-text-muted">{subValue}</span>}
          </div>
        </div>
      </div>
    </Card>
  );
}

function CoverageBar({
  label,
  tone,
  count,
  total,
}: {
  label: string;
  tone: 'green' | 'amber' | 'red' | 'gray' | 'neutral' | 'blue';
  count: number;
  total: number;
}) {
  const percent = pct(count, total);
  const color = {
    green: 'bg-status-green',
    amber: 'bg-status-amber',
    red: 'bg-status-red',
    gray: 'bg-text-dim',
    neutral: 'bg-white/20',
    blue: 'bg-status-blue',
  }[tone];
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-text-secondary">{label}</span>
        <span className="font-mono text-text-muted">
          {count} <span className="text-text-dim">·</span> {percent}%
        </span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.04]">
        <div className={cn('h-full', color)} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
