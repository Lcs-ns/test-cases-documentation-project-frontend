import { useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, GripVertical, Plus, Save, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Field } from '@/components/ui/Field';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { PageLoader } from '@/components/ui/Spinner';
import { TagSelector } from '@/components/common/TagSelector';
import { testCasesApi, toApiError, usersApi, testSuitesApi } from '@/api';
import { useWorkspaceCtx } from '@/contexts/WorkspaceContext';
import type { Priority, TestCaseStatus, Tag } from '@/types/models';

const stepSchema = z.object({
  order: z.number().int().min(1),
  action: z.string().min(1, 'Action is required').max(2000),
  expectedResult: z.string().max(2000).optional().nullable(),
  data: z.string().max(2000).optional().nullable(),
});

const schema = z.object({
  code: z.string().min(1, 'Code is required').max(50),
  title: z.string().min(2).max(500),
  description: z.string().max(5000).optional(),
  preconditions: z.string().max(2000).optional(),
  expectedResult: z.string().max(2000).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  status: z.enum(['DRAFT', 'ACTIVE', 'DEPRECATED', 'ARCHIVED']),
  estimatedTime: z.number().int().min(0).optional().nullable(),
  ownerId: z.string().uuid().optional().nullable().or(z.literal('').transform(() => null)),
  suiteId: z.string().uuid().optional().nullable().or(z.literal('').transform(() => null)),
  steps: z.array(stepSchema).default([]),
});
type FormValues = z.infer<typeof schema>;

export function TestCaseFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { activeProject } = useWorkspaceCtx();
  const [tags, setTags] = useState<Tag[]>([]);

  const editQuery = useQuery({
    queryKey: ['test-case', id],
    queryFn: () => testCasesApi.get(id!),
    enabled: isEdit,
  });
  const suitesQuery = useQuery({
    queryKey: ['test-suites', activeProject?.id],
    queryFn: () => testSuitesApi.list({ projectId: activeProject!.id, limit: 100 }),
    enabled: !!activeProject,
  });
  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: () => usersApi.list({ limit: 100 }).catch(() => null),
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: '',
      title: '',
      priority: 'MEDIUM',
      status: 'DRAFT',
      steps: [{ order: 1, action: '', expectedResult: '', data: '' }],
    },
  });

  const { fields, append, remove, move } = useFieldArray({ control: form.control, name: 'steps' });

  // Hydrate edit data
  useEffect(() => {
    if (!isEdit || !editQuery.data) return;
    const tc = editQuery.data;
    form.reset({
      code: tc.code,
      title: tc.title,
      description: tc.description ?? '',
      preconditions: tc.preconditions ?? '',
      expectedResult: tc.expectedResult ?? '',
      priority: tc.priority,
      status: tc.status,
      estimatedTime: tc.estimatedTime ?? null,
      ownerId: tc.ownerId ?? null,
      suiteId: tc.suiteId ?? null,
      steps:
        tc.steps && tc.steps.length > 0
          ? tc.steps.map((s) => ({
              order: s.order,
              action: s.action,
              expectedResult: s.expectedResult ?? '',
              data: s.data ?? '',
            }))
          : [{ order: 1, action: '', expectedResult: '', data: '' }],
    });
    setTags(tc.tags?.map((t) => t.tag) ?? []);
  }, [isEdit, editQuery.data]);  // eslint-disable-line react-hooks/exhaustive-deps

  const createMutation = useMutation({
    mutationFn: (input: FormValues) =>
      testCasesApi.create({
        projectId: activeProject!.id,
        code: input.code,
        title: input.title,
        description: input.description,
        preconditions: input.preconditions,
        expectedResult: input.expectedResult,
        priority: input.priority,
        status: input.status,
        estimatedTime: input.estimatedTime ?? null,
        ownerId: input.ownerId || null,
        suiteId: input.suiteId || null,
        steps: input.steps.map((s, idx) => ({ ...s, order: idx + 1 })),
        tagIds: tags.map((t) => t.id),
      }),
    onSuccess: (created) => {
      toast.success('Test case created');
      qc.invalidateQueries({ queryKey: ['test-cases'] });
      navigate(`/test-cases/${created.id}`, { replace: true });
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const updateMutation = useMutation({
    mutationFn: (input: FormValues) =>
      testCasesApi.update(id!, {
        title: input.title,
        description: input.description,
        preconditions: input.preconditions,
        expectedResult: input.expectedResult,
        priority: input.priority,
        status: input.status,
        estimatedTime: input.estimatedTime ?? null,
        ownerId: input.ownerId || null,
        suiteId: input.suiteId || null,
        steps: input.steps.map((s, idx) => ({ ...s, order: idx + 1 })),
        tagIds: tags.map((t) => t.id),
      }),
    onSuccess: () => {
      toast.success('Test case updated');
      qc.invalidateQueries({ queryKey: ['test-cases'] });
      qc.invalidateQueries({ queryKey: ['test-case', id] });
      navigate(`/test-cases/${id}`);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  if (!activeProject) {
    return <PageLoader label="Loading project…" />;
  }
  if (isEdit && editQuery.isLoading) return <PageLoader />;

  const onSubmit = (values: FormValues) => {
    if (isEdit) updateMutation.mutate(values);
    else createMutation.mutate(values);
  };

  return (
    <>
      <Link
        to={isEdit ? `/test-cases/${id}` : '/test-cases'}
        className="mb-3 inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {isEdit ? 'Back to test case' : 'All test cases'}
      </Link>

      <PageHeader
        kicker={isEdit ? 'Edit' : 'New'}
        title={isEdit ? 'Edit test case' : 'New test case'}
        subtitle="Describe the case clearly. Steps and acceptance criteria will be used during execution."
        actions={
          <>
            <Button variant="ghost" onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button
              onClick={form.handleSubmit(onSubmit)}
              loading={createMutation.isPending || updateMutation.isPending}
              leftIcon={<Save className="h-4 w-4" />}
            >
              {isEdit ? 'Save changes' : 'Create case'}
            </Button>
          </>
        }
      />

      <form className="grid grid-cols-1 gap-6 lg:grid-cols-3" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Identity</div>
              <h3 className="mt-1 text-base font-semibold tracking-tight">Basics</h3>
            </CardHeader>
            <CardBody className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <Field label="Code" error={form.formState.errors.code?.message} required hint="Unique within project">
                  <Input
                    invalid={!!form.formState.errors.code}
                    placeholder={`${activeProject.key}-001`}
                    disabled={isEdit}
                    {...form.register('code')}
                  />
                </Field>
                <div className="col-span-2">
                  <Field label="Title" error={form.formState.errors.title?.message} required>
                    <Input
                      invalid={!!form.formState.errors.title}
                      placeholder="User can sign in with valid credentials"
                      {...form.register('title')}
                    />
                  </Field>
                </div>
              </div>
              <Field label="Description" error={form.formState.errors.description?.message}>
                <Textarea
                  rows={3}
                  placeholder="Optional rationale, context, or background."
                  {...form.register('description')}
                />
              </Field>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Behavior</div>
              <h3 className="mt-1 text-base font-semibold tracking-tight">Preconditions & expected result</h3>
            </CardHeader>
            <CardBody className="space-y-4">
              <Field label="Preconditions">
                <Textarea
                  rows={3}
                  placeholder="What must be true before this case can run."
                  {...form.register('preconditions')}
                />
              </Field>
              <Field label="Expected result">
                <Textarea
                  rows={3}
                  placeholder="The acceptance criteria for the whole case."
                  {...form.register('expectedResult')}
                />
              </Field>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Steps</div>
                  <h3 className="mt-1 text-base font-semibold tracking-tight">Execution steps</h3>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                  onClick={() =>
                    append({
                      order: fields.length + 1,
                      action: '',
                      expectedResult: '',
                      data: '',
                    })
                  }
                >
                  Add step
                </Button>
              </div>
            </CardHeader>
            <CardBody>
              {fields.length === 0 ? (
                <p className="text-sm text-text-muted">No steps yet. Add the first one.</p>
              ) : (
                <ul className="space-y-3">
                  {fields.map((f, idx) => (
                    <li
                      key={f.id}
                      className="grid grid-cols-[28px_1fr_auto] gap-3 rounded-xl border border-border bg-white/[0.02] p-3"
                    >
                      <div className="flex flex-col items-center gap-2">
                        <span className="grid h-7 w-7 place-items-center rounded-full bg-accent/10 font-mono text-[11px] font-semibold text-accent">
                          {idx + 1}
                        </span>
                        <div className="flex flex-col gap-1">
                          <button
                            type="button"
                            onClick={() => idx > 0 && move(idx, idx - 1)}
                            disabled={idx === 0}
                            className="rounded p-0.5 text-text-muted hover:bg-white/[0.06] hover:text-text-primary disabled:opacity-30"
                          >
                            <GripVertical className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Field label="Action" error={form.formState.errors.steps?.[idx]?.action?.message} required>
                          <Input
                            invalid={!!form.formState.errors.steps?.[idx]?.action}
                            placeholder="Click the Sign in button"
                            {...form.register(`steps.${idx}.action` as const)}
                          />
                        </Field>
                        <div className="grid gap-2 sm:grid-cols-2">
                          <Field label="Test data">
                            <Input placeholder="user@test.com" {...form.register(`steps.${idx}.data` as const)} />
                          </Field>
                          <Field label="Expected">
                            <Input
                              placeholder="Dashboard is shown"
                              {...form.register(`steps.${idx}.expectedResult` as const)}
                            />
                          </Field>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(idx)}
                        className="self-start rounded-md p-1 text-text-muted hover:bg-status-red/10 hover:text-status-red"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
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
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Classification</div>
              <h3 className="mt-1 text-base font-semibold tracking-tight">Status & priority</h3>
            </CardHeader>
            <CardBody className="space-y-4">
              <Field label="Status">
                <Select {...form.register('status')}>
                  {(['DRAFT', 'ACTIVE', 'DEPRECATED', 'ARCHIVED'] as TestCaseStatus[]).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Priority">
                <Select {...form.register('priority')}>
                  {(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as Priority[]).map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Estimated time" hint="In minutes">
                <Input
                  type="number"
                  min={0}
                  placeholder="5"
                  {...form.register('estimatedTime', {
                    setValueAs: (v) => (v === '' || v == null ? null : Number(v)),
                  })}
                />
              </Field>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Routing</div>
              <h3 className="mt-1 text-base font-semibold tracking-tight">Suite & owner</h3>
            </CardHeader>
            <CardBody className="space-y-4">
              <Field label="Suite">
                <Select {...form.register('suiteId')}>
                  <option value="">— unassigned —</option>
                  {suitesQuery.data?.data.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Owner" hint={!usersQuery.data ? 'Listing users requires admin role.' : undefined}>
                <Select {...form.register('ownerId')}>
                  <option value="">— unassigned —</option>
                  {usersQuery.data?.data.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </Select>
              </Field>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Labels</div>
              <h3 className="mt-1 text-base font-semibold tracking-tight">Tags</h3>
            </CardHeader>
            <CardBody>
              <TagSelector value={tags} onChange={setTags} />
            </CardBody>
          </Card>
        </div>
      </form>
    </>
  );
}
