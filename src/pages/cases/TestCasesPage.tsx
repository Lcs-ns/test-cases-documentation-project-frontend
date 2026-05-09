import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ListChecks, Plus, Search, FolderKanban, FilterX, Bot, MessagesSquare, Paperclip } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Empty } from '@/components/ui/Empty';
import { InlineLoader } from '@/components/ui/Spinner';
import { Pagination } from '@/components/ui/Pagination';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { PriorityBadge, StatusBadge } from '@/components/ui/StatusBadges';
import { TagChip } from '@/components/common/TagChip';
import { testCasesApi, testSuitesApi, tagsApi } from '@/api';
import { useDebounce } from '@/hooks/useDebounce';
import { useWorkspaceCtx } from '@/contexts/WorkspaceContext';
import type { Priority, TestCaseStatus } from '@/types/models';
import { timeAgo } from '@/lib/utils';

export function TestCasesPage() {
  const { activeProject } = useWorkspaceCtx();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const [search, setSearch] = useState(params.get('search') ?? '');
  const debouncedSearch = useDebounce(search, 250);
  const [page, setPage] = useState(Number(params.get('page')) || 1);
  const [status, setStatus] = useState<TestCaseStatus | ''>((params.get('status') as TestCaseStatus) ?? '');
  const [priority, setPriority] = useState<Priority | ''>((params.get('priority') as Priority) ?? '');
  const [suiteId, setSuiteId] = useState<string>(params.get('suiteId') ?? '');
  const [tagIds, setTagIds] = useState<string>(params.get('tagIds') ?? '');

  // Sync filters to URL
  useEffect(() => {
    const next = new URLSearchParams();
    if (debouncedSearch) next.set('search', debouncedSearch);
    if (status) next.set('status', status);
    if (priority) next.set('priority', priority);
    if (suiteId) next.set('suiteId', suiteId);
    if (tagIds) next.set('tagIds', tagIds);
    if (page > 1) next.set('page', String(page));
    setParams(next, { replace: true });
  }, [debouncedSearch, status, priority, suiteId, tagIds, page, setParams]);

  const suitesQuery = useQuery({
    queryKey: ['test-suites', activeProject?.id],
    queryFn: () => testSuitesApi.list({ projectId: activeProject!.id, limit: 100 }),
    enabled: !!activeProject,
  });
  const tagsQuery = useQuery({
    queryKey: ['tags-all'],
    queryFn: () => tagsApi.list({ limit: 100 }),
  });

  const { data, isLoading, isFetching } = useQuery({
    queryKey: [
      'test-cases',
      { projectId: activeProject?.id, search: debouncedSearch, status, priority, suiteId, tagIds, page },
    ],
    queryFn: () =>
      testCasesApi.list({
        projectId: activeProject!.id,
        search: debouncedSearch || undefined,
        status: status || undefined,
        priority: priority || undefined,
        suiteId: suiteId || undefined,
        tagIds: tagIds || undefined,
        page,
        limit: 20,
      }),
    enabled: !!activeProject,
  });

  const hasFilters = !!(search || status || priority || suiteId || tagIds);

  const suiteOptions = useMemo(
    () =>
      (suitesQuery.data?.data ?? []).map((s) => ({
        id: s.id,
        name: s.name,
      })),
    [suitesQuery.data],
  );

  if (!activeProject) {
    return (
      <>
        <PageHeader kicker="Library" title="Test Cases" />
        <Empty
          icon={<FolderKanban className="h-5 w-5" />}
          title="Pick a project"
          description="Test cases live inside projects."
          action={<Link to="/projects"><Button>Browse projects</Button></Link>}
        />
      </>
    );
  }

  const clearFilters = () => {
    setSearch('');
    setStatus('');
    setPriority('');
    setSuiteId('');
    setTagIds('');
    setPage(1);
  };

  return (
    <>
      <PageHeader
        kicker={activeProject.key}
        title="Test Cases"
        subtitle="Search, filter, and manage manual cases. Link them to automation when ready."
        actions={
          <Button onClick={() => navigate('/test-cases/new')} leftIcon={<Plus className="h-4 w-4" />}>
            New case
          </Button>
        }
      />

      <Card className="mb-4 p-3">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-12">
          <div className="md:col-span-4">
            <Input
              placeholder="Search by code or title…"
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="md:col-span-2">
            <Select value={status} onChange={(e) => { setPage(1); setStatus(e.target.value as TestCaseStatus | ''); }}>
              <option value="">Any status</option>
              {(['DRAFT', 'ACTIVE', 'DEPRECATED', 'ARCHIVED'] as TestCaseStatus[]).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select value={priority} onChange={(e) => { setPage(1); setPriority(e.target.value as Priority | ''); }}>
              <option value="">Any priority</option>
              {(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as Priority[]).map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select value={suiteId} onChange={(e) => { setPage(1); setSuiteId(e.target.value); }}>
              <option value="">Any suite</option>
              {suiteOptions.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select value={tagIds} onChange={(e) => { setPage(1); setTagIds(e.target.value); }}>
              <option value="">Any tag</option>
              {tagsQuery.data?.data.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </Select>
          </div>
        </div>
        {hasFilters && (
          <div className="mt-2 flex justify-end">
            <Button size="sm" variant="ghost" leftIcon={<FilterX className="h-3.5 w-3.5" />} onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        )}
      </Card>

      {isLoading ? (
        <InlineLoader />
      ) : data && data.data.length > 0 ? (
        <>
          <Table>
            <THead>
              <TR>
                <TH>Code</TH>
                <TH>Title</TH>
                <TH>Suite</TH>
                <TH>Status</TH>
                <TH>Priority</TH>
                <TH>Tags</TH>
                <TH>Owner</TH>
                <TH>Updated</TH>
              </TR>
            </THead>
            <TBody>
              {data.data.map((c) => (
                <TR key={c.id} className="cursor-pointer" onClick={() => navigate(`/test-cases/${c.id}`)}>
                  <TD>
                    <span className="font-mono text-[11px] text-text-muted">{c.code}</span>
                  </TD>
                  <TD>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{c.title}</span>
                      {(c._count?.automationMappings ?? 0) > 0 && (
                        <Badge tone="accent" dot>
                          <Bot className="h-2.5 w-2.5" /> Auto
                        </Badge>
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-text-muted">
                      {(c._count?.comments ?? 0) > 0 && (
                        <span className="inline-flex items-center gap-0.5">
                          <MessagesSquare className="h-3 w-3" /> {c._count?.comments}
                        </span>
                      )}
                      {(c._count?.attachments ?? 0) > 0 && (
                        <span className="inline-flex items-center gap-0.5">
                          <Paperclip className="h-3 w-3" /> {c._count?.attachments}
                        </span>
                      )}
                    </div>
                  </TD>
                  <TD className="text-xs text-text-secondary">
                    {c.suite?.name ?? <span className="text-text-muted">—</span>}
                  </TD>
                  <TD>
                    <StatusBadge value={c.status} />
                  </TD>
                  <TD>
                    <PriorityBadge value={c.priority} />
                  </TD>
                  <TD>
                    <div className="flex flex-wrap gap-1">
                      {c.tags?.slice(0, 3).map((t) => <TagChip key={t.tagId} tag={t.tag} />)}
                      {(c.tags?.length ?? 0) > 3 && (
                        <span className="font-mono text-[10px] text-text-muted">+{(c.tags?.length ?? 0) - 3}</span>
                      )}
                    </div>
                  </TD>
                  <TD className="text-xs text-text-secondary">
                    {c.owner?.name ?? <span className="text-text-muted">—</span>}
                  </TD>
                  <TD className="text-xs text-text-muted">{timeAgo(c.updatedAt)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
          <div className="mt-4 flex items-center justify-between">
            <p className="text-xs text-text-muted">{isFetching ? 'Refreshing…' : ''}</p>
            <Pagination meta={data.meta} onPage={setPage} />
          </div>
        </>
      ) : (
        <Empty
          icon={<ListChecks className="h-5 w-5" />}
          title={hasFilters ? 'No matches' : 'No test cases yet'}
          description={hasFilters ? 'Try adjusting your filters.' : 'Create your first manual test case.'}
          action={
            hasFilters ? (
              <Button variant="secondary" leftIcon={<FilterX className="h-4 w-4" />} onClick={clearFilters}>
                Clear filters
              </Button>
            ) : (
              <Button onClick={() => navigate('/test-cases/new')} leftIcon={<Plus className="h-4 w-4" />}>
                New case
              </Button>
            )
          }
        />
      )}
    </>
  );
}
