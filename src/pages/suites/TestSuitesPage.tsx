import { useState, useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Layers, Plus, ArrowRight, ChevronRight, ChevronDown, MoreVertical, Trash2, Pencil, FolderKanban } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field } from '@/components/ui/Field';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { Empty } from '@/components/ui/Empty';
import { Dialog } from '@/components/ui/Dialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { InlineLoader } from '@/components/ui/Spinner';
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown';
import { Badge } from '@/components/ui/Badge';
import { testSuitesApi, toApiError } from '@/api';
import { useWorkspaceCtx } from '@/contexts/WorkspaceContext';
import type { TestSuite } from '@/types/models';
import { cn } from '@/lib/utils';

const schema = z.object({
  projectId: z.string().uuid(),
  name: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  parentId: z.string().uuid().optional().nullable(),
  order: z.number().int().min(0).default(0),
});
type FormValues = z.infer<typeof schema>;

export function TestSuitesPage() {
  const { activeProject } = useWorkspaceCtx();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [open, setOpen] = useState<{ mode: 'create'; parentId?: string | null } | { mode: 'edit'; suite: TestSuite } | null>(null);
  const [confirm, setConfirm] = useState<TestSuite | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['test-suites', activeProject?.id],
    queryFn: () => testSuitesApi.list({ projectId: activeProject!.id, limit: 100 }),
    enabled: !!activeProject,
  });

  const tree = useMemo(() => buildTree(data?.data ?? []), [data]);

  const createMutation = useMutation({
    mutationFn: (input: FormValues) => testSuitesApi.create(input),
    onSuccess: () => {
      toast.success('Suite created');
      qc.invalidateQueries({ queryKey: ['test-suites'] });
      setOpen(null);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, ...input }: { id: string } & Partial<FormValues>) => testSuitesApi.update(id, input),
    onSuccess: () => {
      toast.success('Suite updated');
      qc.invalidateQueries({ queryKey: ['test-suites'] });
      setOpen(null);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => testSuitesApi.remove(id),
    onSuccess: () => {
      toast.success('Suite deleted');
      qc.invalidateQueries({ queryKey: ['test-suites'] });
      setConfirm(null);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  if (!activeProject) {
    return (
      <>
        <PageHeader kicker="Library" title="Test Suites" />
        <Empty
          icon={<FolderKanban className="h-5 w-5" />}
          title="Pick a project"
          description="Test suites are scoped to a project."
          action={<Link to="/projects"><Button>Browse projects</Button></Link>}
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        kicker={activeProject.key}
        title="Test Suites"
        subtitle="Group test cases hierarchically by feature, module, or surface."
        actions={
          <Button onClick={() => setOpen({ mode: 'create' })} leftIcon={<Plus className="h-4 w-4" />}>
            New suite
          </Button>
        }
      />

      {isLoading ? (
        <InlineLoader />
      ) : tree.length === 0 ? (
        <Empty
          icon={<Layers className="h-5 w-5" />}
          title="No suites yet"
          description="Create your first suite to start organizing test cases."
          action={
            <Button onClick={() => setOpen({ mode: 'create' })} leftIcon={<Plus className="h-4 w-4" />}>
              New suite
            </Button>
          }
        />
      ) : (
        <Card>
          <div className="divide-y divide-border">
            {tree.map((node) => (
              <SuiteNode
                key={node.id}
                node={node}
                depth={0}
                onAddChild={(parent) => setOpen({ mode: 'create', parentId: parent.id })}
                onEdit={(s) => setOpen({ mode: 'edit', suite: s })}
                onDelete={(s) => setConfirm(s)}
                onView={() => navigate(`/test-cases?suiteId=${node.id}`)}
              />
            ))}
          </div>
        </Card>
      )}

      {open && (
        <SuiteFormDialog
          open
          onClose={() => setOpen(null)}
          projectId={activeProject.id}
          parents={data?.data ?? []}
          initial={
            open.mode === 'edit'
              ? {
                  projectId: activeProject.id,
                  name: open.suite.name,
                  description: open.suite.description ?? '',
                  parentId: open.suite.parentId,
                  order: open.suite.order,
                }
              : { projectId: activeProject.id, parentId: open.parentId ?? null, name: '', order: 0 }
          }
          onSubmit={(values) => {
            if (open.mode === 'edit') {
              updateMutation.mutate({ id: open.suite.id, ...values });
            } else {
              createMutation.mutate(values);
            }
          }}
          loading={createMutation.isPending || updateMutation.isPending}
          mode={open.mode}
        />
      )}

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={() => confirm && deleteMutation.mutate(confirm.id)}
        title={`Delete suite "${confirm?.name ?? ''}"?`}
        description="Test cases in this suite will become unassigned. Sub-suites must be removed first."
        confirmLabel="Delete suite"
        destructive
        loading={deleteMutation.isPending}
      />
    </>
  );
}

interface SuiteNodeData extends TestSuite {
  children: SuiteNodeData[];
}

function buildTree(items: TestSuite[]): SuiteNodeData[] {
  const map = new Map<string, SuiteNodeData>();
  items.forEach((it) => map.set(it.id, { ...it, children: [] }));
  const roots: SuiteNodeData[] = [];
  map.forEach((node) => {
    if (node.parentId && map.has(node.parentId)) {
      map.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  });
  const sortRec = (arr: SuiteNodeData[]) => {
    arr.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
    arr.forEach((c) => sortRec(c.children));
  };
  sortRec(roots);
  return roots;
}

function SuiteNode({
  node,
  depth,
  onAddChild,
  onEdit,
  onDelete,
  onView,
}: {
  node: SuiteNodeData;
  depth: number;
  onAddChild: (parent: TestSuite) => void;
  onEdit: (s: TestSuite) => void;
  onDelete: (s: TestSuite) => void;
  onView: (s: TestSuite) => void;
}) {
  const [open, setOpen] = useState(true);
  const hasChildren = node.children.length > 0;

  return (
    <>
      <div
        className="group flex items-center justify-between gap-2 px-3 py-2.5 transition-colors hover:bg-white/[0.02]"
        style={{ paddingLeft: `${12 + depth * 22}px` }}
      >
        <div className="flex min-w-0 items-center gap-2">
          {hasChildren ? (
            <button
              onClick={() => setOpen((o) => !o)}
              className="rounded p-1 text-text-muted hover:bg-white/[0.04] hover:text-text-primary"
            >
              {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
            </button>
          ) : (
            <span className="w-6" />
          )}
          <Layers className={cn('h-4 w-4', depth === 0 ? 'text-accent' : 'text-text-muted')} />
          <button
            type="button"
            onClick={() => onView(node)}
            className="truncate text-left text-sm font-medium text-text-primary hover:text-accent"
          >
            {node.name}
          </button>
          {node._count?.testCases ? (
            <Badge tone="neutral">{node._count.testCases} cases</Badge>
          ) : null}
        </div>
        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <Button size="sm" variant="ghost" onClick={() => onAddChild(node)} leftIcon={<Plus className="h-3.5 w-3.5" />}>
            Sub-suite
          </Button>
          <Dropdown
            trigger={
              <span className="inline-grid h-8 w-8 place-items-center rounded-lg text-text-muted hover:bg-white/[0.04] hover:text-text-primary">
                <MoreVertical className="h-4 w-4" />
              </span>
            }
          >
            <div className="w-[160px] py-1">
              <DropdownItem onClick={() => onEdit(node)}>
                <Pencil className="h-3.5 w-3.5" /> Edit
              </DropdownItem>
              <DropdownItem onClick={() => onView(node)}>
                <ArrowRight className="h-3.5 w-3.5" /> View cases
              </DropdownItem>
              <DropdownItem destructive onClick={() => onDelete(node)}>
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </DropdownItem>
            </div>
          </Dropdown>
        </div>
      </div>
      {hasChildren && open && (
        <div>
          {node.children.map((child) => (
            <SuiteNode
              key={child.id}
              node={child}
              depth={depth + 1}
              onAddChild={onAddChild}
              onEdit={onEdit}
              onDelete={onDelete}
              onView={onView}
            />
          ))}
        </div>
      )}
    </>
  );
}

function SuiteFormDialog({
  open,
  onClose,
  projectId,
  parents,
  initial,
  onSubmit,
  loading,
  mode,
}: {
  open: boolean;
  onClose: () => void;
  projectId: string;
  parents: TestSuite[];
  initial: FormValues;
  onSubmit: (values: FormValues) => void;
  loading?: boolean;
  mode: 'create' | 'edit';
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initial,
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={mode === 'create' ? 'New test suite' : 'Edit test suite'}
      description="Suites group test cases by feature or module. They can be nested."
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit((vals) => onSubmit({ ...vals, projectId }))}
            loading={loading}
          >
            {mode === 'create' ? 'Create suite' : 'Save changes'}
          </Button>
        </>
      }
    >
      <form className="space-y-4 p-5">
        <Field label="Name" error={errors.name?.message} required>
          <Input invalid={!!errors.name} {...register('name')} />
        </Field>
        <Field label="Parent suite" hint="Leave blank to make this a top-level suite">
          <Select {...register('parentId')}>
            <option value="">— top-level —</option>
            {parents.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Description">
          <Textarea {...register('description')} />
        </Field>
        <Field label="Order">
          <Input type="number" min={0} {...register('order', { valueAsNumber: true })} />
        </Field>
      </form>
    </Dialog>
  );
}
