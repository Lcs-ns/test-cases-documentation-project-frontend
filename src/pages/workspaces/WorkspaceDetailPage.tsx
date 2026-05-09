import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building2, ArrowLeft, Trash2, UserPlus, Users, FolderKanban, Save, MoreVertical } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { Field } from '@/components/ui/Field';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Dialog } from '@/components/ui/Dialog';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { PageLoader } from '@/components/ui/Spinner';
import { Empty } from '@/components/ui/Empty';
import { workspacesApi, usersApi, toApiError } from '@/api';
import { timeAgo } from '@/lib/utils';
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown';
import type { WorkspaceRole } from '@/types/models';

export function WorkspaceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [openAdd, setOpenAdd] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['workspace', id],
    queryFn: () => workspacesApi.get(id!),
    enabled: !!id,
  });

  const updateForm = useForm<{ name: string; description?: string }>({
    values: data ? { name: data.name, description: data.description ?? '' } : undefined,
  });

  const updateMutation = useMutation({
    mutationFn: (input: { name: string; description?: string }) => workspacesApi.update(id!, input),
    onSuccess: () => {
      toast.success('Workspace updated');
      qc.invalidateQueries({ queryKey: ['workspace', id] });
      qc.invalidateQueries({ queryKey: ['workspaces'] });
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const deleteMutation = useMutation({
    mutationFn: () => workspacesApi.remove(id!),
    onSuccess: () => {
      toast.success('Workspace deleted');
      qc.invalidateQueries({ queryKey: ['workspaces'] });
      navigate('/workspaces');
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  if (isLoading || !data) return <PageLoader />;

  return (
    <>
      <Link to="/workspaces" className="mb-3 inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary">
        <ArrowLeft className="h-3.5 w-3.5" />
        All workspaces
      </Link>

      <PageHeader
        kicker={data.slug}
        title={data.name}
        subtitle={data.description ?? 'Workspace overview, projects, and members.'}
        actions={
          <Button variant="danger" onClick={() => setConfirmDelete(true)} leftIcon={<Trash2 className="h-4 w-4" />}>
            Delete
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Settings + projects */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <div className="border-b border-border p-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Settings</div>
              <h3 className="mt-1 text-base font-semibold tracking-tight">General</h3>
            </div>
            <form
              className="space-y-4 p-5"
              onSubmit={updateForm.handleSubmit((vals) => updateMutation.mutate(vals))}
            >
              <Field label="Name" required>
                <Input {...updateForm.register('name', { required: true })} />
              </Field>
              <Field label="Description">
                <Textarea {...updateForm.register('description')} />
              </Field>
              <div className="flex justify-end">
                <Button type="submit" leftIcon={<Save className="h-4 w-4" />} loading={updateMutation.isPending}>
                  Save changes
                </Button>
              </div>
            </form>
          </Card>

          <Card>
            <div className="flex items-center justify-between border-b border-border p-5">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Projects</div>
                <h3 className="mt-1 text-base font-semibold tracking-tight">Projects in this workspace</h3>
              </div>
              <Link to="/projects">
                <Button variant="ghost" size="sm" rightIcon={<FolderKanban className="h-3.5 w-3.5" />}>
                  Manage projects
                </Button>
              </Link>
            </div>
            <div className="divide-y divide-border">
              {!data.projects || data.projects.length === 0 ? (
                <div className="p-5">
                  <Empty
                    icon={<FolderKanban className="h-5 w-5" />}
                    title="No projects yet"
                    description="Create your first project from the Projects page."
                  />
                </div>
              ) : (
                data.projects.map((p) => (
                  <Link
                    key={p.id}
                    to={`/projects/${p.id}`}
                    className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-white/[0.02]"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge tone="accent">{p.key}</Badge>
                        <span className="text-sm font-medium text-text-primary">{p.name}</span>
                      </div>
                      {p.description && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-text-secondary">{p.description}</p>
                      )}
                    </div>
                    <span className="font-mono text-[10px] text-text-muted">
                      {timeAgo(p.createdAt)}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* Members */}
        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between border-b border-border p-5">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Team</div>
                <h3 className="mt-1 text-base font-semibold tracking-tight">Members</h3>
              </div>
              <Button size="sm" variant="secondary" leftIcon={<UserPlus className="h-3.5 w-3.5" />} onClick={() => setOpenAdd(true)}>
                Add
              </Button>
            </div>
            <div className="divide-y divide-border">
              {data.members.length === 0 ? (
                <div className="p-5">
                  <Empty icon={<Users className="h-5 w-5" />} title="No members" />
                </div>
              ) : (
                data.members.map((m) => (
                  <MemberRow
                    key={m.id}
                    workspaceId={id!}
                    member={m}
                    onChanged={() => qc.invalidateQueries({ queryKey: ['workspace', id] })}
                  />
                ))
              )}
            </div>
          </Card>

          <Card>
            <div className="border-b border-border p-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Metadata</div>
              <h3 className="mt-1 text-base font-semibold tracking-tight">Details</h3>
            </div>
            <dl className="divide-y divide-border">
              <DLRow label="Workspace ID" value={<span className="font-mono text-[11px]">{data.id}</span>} />
              <DLRow label="Slug" value={<span className="font-mono text-[11px] text-text-secondary">/{data.slug}</span>} />
              <DLRow label="Status" value={<Badge tone={data.isActive ? 'green' : 'gray'} dot>{data.isActive ? 'Active' : 'Inactive'}</Badge>} />
              <DLRow label="Created" value={<span className="text-xs text-text-secondary">{timeAgo(data.createdAt)}</span>} />
              <DLRow label="Updated" value={<span className="text-xs text-text-secondary">{timeAgo(data.updatedAt)}</span>} />
            </dl>
          </Card>
        </div>
      </div>

      <AddMemberDialog
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        workspaceId={id!}
        onAdded={() => {
          qc.invalidateQueries({ queryKey: ['workspace', id] });
          setOpenAdd(false);
        }}
      />

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => deleteMutation.mutate()}
        title="Delete this workspace?"
        description="All projects, suites, cases, and runs in it will be removed. This cannot be undone."
        confirmLabel="Delete workspace"
        destructive
        loading={deleteMutation.isPending}
      />
    </>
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

function MemberRow({
  workspaceId,
  member,
  onChanged,
}: {
  workspaceId: string;
  member: NonNullable<Awaited<ReturnType<typeof workspacesApi.get>>['members'][number]>;
  onChanged: () => void;
}) {
  const [role, setRole] = useState<WorkspaceRole>(member.role);
  const updateMutation = useMutation({
    mutationFn: (r: WorkspaceRole) => workspacesApi.updateMember(workspaceId, member.userId, r),
    onSuccess: () => {
      toast.success('Role updated');
      onChanged();
    },
    onError: (err) => toast.error(toApiError(err).message),
  });
  const removeMutation = useMutation({
    mutationFn: () => workspacesApi.removeMember(workspaceId, member.userId),
    onSuccess: () => {
      toast.success('Member removed');
      onChanged();
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  return (
    <div className="flex items-center justify-between gap-3 p-4">
      <div className="flex items-center gap-3 min-w-0">
        <Avatar name={member.user?.name ?? '?'} />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-text-primary">{member.user?.name}</p>
          <p className="truncate text-[11px] text-text-muted">{member.user?.email}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Select
          value={role}
          onChange={(e) => {
            const r = e.target.value as WorkspaceRole;
            setRole(r);
            updateMutation.mutate(r);
          }}
          className="h-8 text-xs"
        >
          <option value="ADMIN">Admin</option>
          <option value="QA">QA</option>
          <option value="VIEWER">Viewer</option>
        </Select>
        <Dropdown
          trigger={
            <span className="inline-grid h-8 w-8 place-items-center rounded-lg text-text-muted hover:bg-white/[0.04] hover:text-text-primary">
              <MoreVertical className="h-4 w-4" />
            </span>
          }
        >
          <div className="w-[160px] py-1">
            <DropdownItem destructive onClick={() => removeMutation.mutate()}>
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </DropdownItem>
          </div>
        </Dropdown>
      </div>
    </div>
  );
}

const addSchema = z.object({
  userId: z.string().uuid('Pick a user'),
  role: z.enum(['ADMIN', 'QA', 'VIEWER']),
});
type AddValues = z.infer<typeof addSchema>;

function AddMemberDialog({
  open,
  onClose,
  workspaceId,
  onAdded,
}: {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  onAdded: () => void;
}) {
  const usersQuery = useQuery({
    queryKey: ['users-pickable'],
    queryFn: () => usersApi.list({ limit: 100 }).catch(() => null),
    enabled: open,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddValues>({ resolver: zodResolver(addSchema), defaultValues: { role: 'QA' } });

  const mutation = useMutation({
    mutationFn: (input: AddValues) => workspacesApi.addMember(workspaceId, input),
    onSuccess: () => {
      toast.success('Member added');
      reset();
      onAdded();
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Add member"
      description="Invite a user to this workspace and assign their role."
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button onClick={handleSubmit((vals) => mutation.mutate(vals))} loading={mutation.isPending}>
            Add member
          </Button>
        </>
      }
    >
      <form className="space-y-4 p-5">
        <Field label="User" error={errors.userId?.message} required hint={!usersQuery.data ? 'Listing users requires admin role.' : undefined}>
          <Select invalid={!!errors.userId} {...register('userId')}>
            <option value="">— pick a user —</option>
            {usersQuery.data?.data.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} · {u.email}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Role" required>
          <Select {...register('role')}>
            <option value="ADMIN">Admin</option>
            <option value="QA">QA</option>
            <option value="VIEWER">Viewer</option>
          </Select>
        </Field>
      </form>
    </Dialog>
  );
}
