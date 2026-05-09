import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { Save, KeyRound, User as UserIcon, Mail, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/contexts/AuthContext';
import { usersApi, toApiError } from '@/api';
import { Avatar } from '@/components/ui/Avatar';

export function SettingsPage() {
  const { user, refreshUser } = useAuth();

  const profileForm = useForm<{ name: string; email: string }>({
    values: user ? { name: user.name, email: user.email } : undefined,
  });

  const updateProfile = useMutation({
    mutationFn: (vals: { name: string; email: string }) =>
      usersApi.update(user!.id, vals),
    onSuccess: () => {
      toast.success('Profile updated');
      refreshUser();
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  const passwordForm = useForm<{ currentPassword: string; newPassword: string }>();
  const changePassword = useMutation({
    mutationFn: (vals: { currentPassword: string; newPassword: string }) =>
      usersApi.changePassword(vals.currentPassword, vals.newPassword),
    onSuccess: () => {
      toast.success('Password changed');
      passwordForm.reset();
    },
    onError: (err) => toast.error(toApiError(err).message),
  });

  if (!user) return null;

  return (
    <>
      <PageHeader kicker="Account" title="Settings" subtitle="Manage your profile and security." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Profile</div>
            <h3 className="mt-1 text-base font-semibold tracking-tight">Personal details</h3>
          </CardHeader>
          <form
            className="space-y-4 p-5"
            onSubmit={profileForm.handleSubmit((vals) => updateProfile.mutate(vals))}
          >
            <Field label="Full name" required>
              <Input
                leftIcon={<UserIcon className="h-4 w-4" />}
                {...profileForm.register('name', { required: true })}
              />
            </Field>
            <Field label="Email" required>
              <Input
                type="email"
                leftIcon={<Mail className="h-4 w-4" />}
                {...profileForm.register('email', { required: true })}
              />
            </Field>
            <div className="flex justify-end">
              <Button type="submit" leftIcon={<Save className="h-4 w-4" />} loading={updateProfile.isPending}>
                Save profile
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <CardBody>
            <div className="flex items-center gap-3">
              <Avatar name={user.name} size="lg" />
              <div className="min-w-0">
                <p className="text-sm font-semibold">{user.name}</p>
                <p className="truncate text-xs text-text-muted">{user.email}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-border p-3">
                <div className="font-mono text-[9px] uppercase tracking-[0.08em] text-text-muted">Role</div>
                <div className="mt-1 flex items-center gap-1.5">
                  <Shield className="h-3 w-3 text-accent" />
                  <Badge tone="accent">{user.role}</Badge>
                </div>
              </div>
              <div className="rounded-lg border border-border p-3">
                <div className="font-mono text-[9px] uppercase tracking-[0.08em] text-text-muted">Status</div>
                <div className="mt-1">
                  <Badge tone={user.isActive ? 'green' : 'gray'} dot>
                    {user.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">Security</div>
            <h3 className="mt-1 text-base font-semibold tracking-tight">Change password</h3>
          </CardHeader>
          <form
            className="space-y-4 p-5"
            onSubmit={passwordForm.handleSubmit((vals) => changePassword.mutate(vals))}
          >
            <Field label="Current password" required>
              <Input
                type="password"
                leftIcon={<KeyRound className="h-4 w-4" />}
                {...passwordForm.register('currentPassword', { required: true })}
              />
            </Field>
            <Field label="New password" required hint="At least 8 chars, with upper, lower, and a number">
              <Input
                type="password"
                leftIcon={<KeyRound className="h-4 w-4" />}
                {...passwordForm.register('newPassword', { required: true, minLength: 8 })}
              />
            </Field>
            <div className="flex justify-end">
              <Button type="submit" leftIcon={<Save className="h-4 w-4" />} loading={changePassword.isPending}>
                Update password
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}
