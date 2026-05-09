import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Bot, Plus, Trash2, RefreshCw, FileCode, Hash } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Input, Select } from '@/components/ui/Input';
import { Dialog } from '@/components/ui/Dialog';
import { Badge } from '@/components/ui/Badge';
import { automationApi, toApiError } from '@/api';
import { timeAgo } from '@/lib/utils';

const schema = z.object({
  automationTargetId: z.string().uuid('Pick a target'),
  fileName: z.string().min(1).max(500),
  testName: z.string().min(1).max(500),
  tag: z.string().max(200).optional(),
  externalId: z.string().max(200).optional(),
});
type FormValues = z.infer<typeof schema>;

export function AutomationMappingsSection({
  testCaseId,
  projectId,
}: {
  testCaseId: string;
  projectId: string;
}) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  const queryKey = ['mappings', { testCaseId }];
  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: () => automationApi.listMappings({ testCaseId }),
  });

  const targets = useQuery({
    queryKey: ['targets', projectId],
    queryFn: () => automationApi.listTargets({ projectId, limit: 100 }),
  });

  const createMutation = useMutation({
    mutationFn: (input: FormValues) =>
      automationApi.createMapping({
        testCaseId,
        ...input,
      }),
    onSuccess: () => {
      toast.success('Mapped to automation');
      qc.invalidateQueries({ queryKey });
      qc.invalidateQueries({ queryKey: ['test-case', testCaseId] });
      setOpen(false);
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => automationApi.removeMapping(id),
    onSuccess: () => {
      toast.success('Mapping removed');
      qc.invalidateQueries({ queryKey });
      qc.invalidateQueries({ queryKey: ['test-case', testCaseId] });
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const syncMutation = useMutation({
    mutationFn: (id: string) =>
      automationApi.updateMapping(id, { lastSyncAt: new Date().toISOString() }),
    onSuccess: () => {
      toast.success('Sync timestamp updated');
      qc.invalidateQueries({ queryKey });
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
                Automation
              </div>
              <h3 className="mt-1 text-base font-semibold tracking-tight">Linked automated tests</h3>
            </div>
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => setOpen(true)}
            >
              Link test
            </Button>
          </div>
        </CardHeader>
        <CardBody>
          {isLoading ? (
            <p className="text-xs text-text-muted">Loading…</p>
          ) : !data || data.data.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-6 text-center">
              <Bot className="mx-auto h-5 w-5 text-text-muted" />
              <p className="mt-2 text-xs text-text-muted">Not yet linked to automation</p>
              <p className="mt-1 text-[11px] text-text-muted">
                Map this manual case to one or more Playwright/Cypress tests.
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {data.data.map((m) => (
                <li key={m.id} className="rounded-xl border border-border bg-white/[0.02] p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-2">
                        {m.automationTarget && (
                          <Badge tone="accent">
                            {m.automationTarget.type}
                          </Badge>
                        )}
                        {m.automationTarget?.name && (
                          <span className="text-xs font-medium text-text-primary">
                            {m.automationTarget.name}
                          </span>
                        )}
                      </div>
                      <div className="flex items-start gap-1.5 font-mono text-[11px] text-text-secondary">
                        <FileCode className="h-3 w-3 shrink-0 translate-y-[2px] text-text-muted" />
                        <span className="break-all">{m.fileName}</span>
                      </div>
                      <div className="flex items-start gap-1.5 font-mono text-[11px] text-text-secondary">
                        <Hash className="h-3 w-3 shrink-0 translate-y-[2px] text-text-muted" />
                        <span className="break-all">{m.testName}</span>
                      </div>
                      <p className="text-[11px] text-text-muted">
                        {m.lastSyncAt ? `Last synced ${timeAgo(m.lastSyncAt)}` : 'Never synced'}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button
                        onClick={() => syncMutation.mutate(m.id)}
                        className="rounded-md p-1.5 text-text-muted hover:bg-white/[0.04] hover:text-text-primary"
                        aria-label="Touch sync"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => removeMutation.mutate(m.id)}
                        className="rounded-md p-1.5 text-text-muted hover:bg-status-red/10 hover:text-status-red"
                        aria-label="Remove mapping"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>

      {open && (
        <MappingDialog
          open
          onClose={() => setOpen(false)}
          targets={targets.data?.data ?? []}
          onSubmit={(values) => createMutation.mutate(values)}
          loading={createMutation.isPending}
        />
      )}
    </>
  );
}

function MappingDialog({
  open,
  onClose,
  targets,
  onSubmit,
  loading,
}: {
  open: boolean;
  onClose: () => void;
  targets: { id: string; name: string; type: string }[];
  onSubmit: (values: FormValues) => void;
  loading?: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Link automated test"
      description="Map this manual case to a Playwright/Cypress test by file and test name."
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={loading}>
            Create mapping
          </Button>
        </>
      }
    >
      <form className="space-y-4 p-5">
        <Field label="Automation target" error={errors.automationTargetId?.message} required hint={targets.length === 0 ? 'No targets yet — create one in Automation.' : undefined}>
          <Select invalid={!!errors.automationTargetId} {...register('automationTargetId')}>
            <option value="">— pick a target —</option>
            {targets.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.type})
              </option>
            ))}
          </Select>
        </Field>
        <Field label="File name" error={errors.fileName?.message} required>
          <Input
            invalid={!!errors.fileName}
            placeholder="tests/auth/login.spec.ts"
            {...register('fileName')}
            className="font-mono text-xs"
          />
        </Field>
        <Field label="Test name" error={errors.testName?.message} required>
          <Input
            invalid={!!errors.testName}
            placeholder="should sign in with valid credentials"
            {...register('testName')}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tag" hint="Optional grouping">
            <Input placeholder="@smoke" {...register('tag')} />
          </Field>
          <Field label="External ID" hint="Optional reporter ID">
            <Input placeholder="LOG-001" {...register('externalId')} />
          </Field>
        </div>
      </form>
    </Dialog>
  );
}
