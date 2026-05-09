import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Bot, Plus, Trash2, Pencil, MoreVertical, GitBranch, ExternalLink, FolderKanban } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Empty } from '@/components/ui/Empty';
import { Dialog } from '@/components/ui/Dialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Field } from '@/components/ui/Field';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown';
import { InlineLoader } from '@/components/ui/Spinner';
import { automationApi, toApiError } from '@/api';
import { useWorkspaceCtx } from '@/contexts/WorkspaceContext';
import type { AutomationTarget } from '@/types/models';
import { timeAgo } from '@/lib/utils';

const schema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().max(1000).optional(),
  type: z.enum(['PLAYWRIGHT', 'CYPRESS', 'SELENIUM', 'OTHER']),
  repository: z.string().url('Must be a URL').optional().or(z.literal('')),
  branch: z.string().max(100).optional(),
});
type FormValues = z.infer<typeof schema>;

export function AutomationPage() {
  const { activeProject } = useWorkspaceCtx();
  const qc = useQueryClient();
  const [open, setOpen] = useState<{ mode: 'create' } | { mode: 'edit'; target: AutomationTarget } | null>(null);
  const [confirm, setConfirm] = useState<AutomationTarget | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['targets', activeProject?.id],
    queryFn: () => automationApi.listTargets({ projectId: activeProject!.id, limit: 50 }),
    enabled: !!activeProject,
  });

  const createMutation = useMutation({
    mutationFn: (input: FormValues) =>
      automationApi.createTarget({
        projectId: activeProject!.id,
        ...input,
        repository: input.repository || undefined,
      }),
    onSuccess: () => {
      toast.success('Target created');
      qc.invalidateQueries({ queryKey: ['targets'] });
      setOpen(null);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, ...input }: { id: string } & FormValues) =>
      automationApi.updateTarget(id, { ...input, repository: input.repository || undefined }),
    onSuccess: () => {
      toast.success('Target updated');
      qc.invalidateQueries({ queryKey: ['targets'] });
      setOpen(null);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => automationApi.removeTarget(id),
    onSuccess: () => {
      toast.success('Target removed');
      qc.invalidateQueries({ queryKey: ['targets'] });
      setConfirm(null);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  if (!activeProject) {
    return (
      <>
        <PageHeader kicker="Execution" title="Automation" />
        <Empty
          icon={<FolderKanban className="h-5 w-5" />}
          title="Pick a project"
          description="Automation targets are scoped to a project."
          action={<Link to="/projects"><Button>Browse projects</Button></Link>}
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        kicker={activeProject.key}
        title="Automation"
        subtitle="Targets connect manual cases to your test repos. Map cases from each test case detail page."
        actions={
          <Button onClick={() => setOpen({ mode: 'create' })} leftIcon={<Plus className="h-4 w-4" />}>
            New target
          </Button>
        }
      />

      {isLoading ? (
        <InlineLoader />
      ) : data && data.data.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.data.map((t) => (
            <Card key={t.id}>
              <CardBody className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-md bg-accent/10 text-accent">
                      <Bot className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold">{t.name}</h3>
                      <div className="mt-0.5 flex items-center gap-2">
                        <Badge tone="accent">{t.type}</Badge>
                        <Badge tone={t.isActive ? 'green' : 'gray'} dot>
                          {t.isActive ? 'Active' : 'Paused'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <Dropdown
                    trigger={
                      <span className="inline-grid h-8 w-8 place-items-center rounded-lg text-text-muted hover:bg-white/[0.04] hover:text-text-primary">
                        <MoreVertical className="h-4 w-4" />
                      </span>
                    }
                  >
                    <div className="w-[160px] py-1">
                      <DropdownItem onClick={() => setOpen({ mode: 'edit', target: t })}>
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </DropdownItem>
                      <DropdownItem destructive onClick={() => setConfirm(t)}>
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </DropdownItem>
                    </div>
                  </Dropdown>
                </div>
                {t.description && (
                  <p className="line-clamp-2 text-xs text-text-secondary">{t.description}</p>
                )}
                {(t.repository || t.branch) && (
                  <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-white/[0.02] px-2.5 py-1.5 font-mono text-[11px]">
                    {t.repository && (
                      <a
                        href={t.repository}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 truncate text-accent hover:underline"
                      >
                        {t.repository.replace(/^https?:\/\//, '')}
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    )}
                    {t.branch && (
                      <span className="flex items-center gap-1 text-text-secondary">
                        <GitBranch className="h-3 w-3" />
                        {t.branch}
                      </span>
                    )}
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-text-muted">
                  <span>{t._count?.mappings ?? 0} mappings</span>
                  <span>Created {timeAgo(t.createdAt)}</span>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      ) : (
        <Empty
          icon={<Bot className="h-5 w-5" />}
          title="No automation targets yet"
          description="Add a target (Playwright, Cypress, Selenium…) to start mapping manual cases."
          action={
            <Button onClick={() => setOpen({ mode: 'create' })} leftIcon={<Plus className="h-4 w-4" />}>
              New target
            </Button>
          }
        />
      )}

      {open && (
        <TargetDialog
          open
          mode={open.mode}
          initial={
            open.mode === 'edit'
              ? {
                  name: open.target.name,
                  description: open.target.description ?? '',
                  type: open.target.type,
                  repository: open.target.repository ?? '',
                  branch: open.target.branch ?? '',
                }
              : { name: '', type: 'PLAYWRIGHT', repository: '', branch: '' }
          }
          onClose={() => setOpen(null)}
          onSubmit={(vals) => {
            if (open.mode === 'edit') updateMutation.mutate({ id: open.target.id, ...vals });
            else createMutation.mutate(vals);
          }}
          loading={createMutation.isPending || updateMutation.isPending}
        />
      )}

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={() => confirm && deleteMutation.mutate(confirm.id)}
        title={`Delete target "${confirm?.name ?? ''}"?`}
        description="All mappings under this target will be removed."
        confirmLabel="Delete target"
        destructive
        loading={deleteMutation.isPending}
      />
    </>
  );
}

function TargetDialog({
  open,
  mode,
  initial,
  onClose,
  onSubmit,
  loading,
}: {
  open: boolean;
  mode: 'create' | 'edit';
  initial: FormValues;
  onClose: () => void;
  onSubmit: (vals: FormValues) => void;
  loading?: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: initial });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={mode === 'create' ? 'New automation target' : 'Edit target'}
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={loading}>
            {mode === 'create' ? 'Create target' : 'Save'}
          </Button>
        </>
      }
    >
      <form className="space-y-4 p-5">
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <Field label="Name" error={errors.name?.message} required>
              <Input invalid={!!errors.name} placeholder="E2E Playwright" {...register('name')} />
            </Field>
          </div>
          <Field label="Type" required>
            <Select {...register('type')}>
              <option value="PLAYWRIGHT">Playwright</option>
              <option value="CYPRESS">Cypress</option>
              <option value="SELENIUM">Selenium</option>
              <option value="OTHER">Other</option>
            </Select>
          </Field>
        </div>
        <Field label="Description">
          <Textarea rows={2} {...register('description')} />
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <Field label="Repository" error={errors.repository?.message} hint="Optional">
              <Input invalid={!!errors.repository} placeholder="https://github.com/acme/app" {...register('repository')} />
            </Field>
          </div>
          <Field label="Branch">
            <Input placeholder="main" {...register('branch')} />
          </Field>
        </div>
      </form>
    </Dialog>
  );
}
