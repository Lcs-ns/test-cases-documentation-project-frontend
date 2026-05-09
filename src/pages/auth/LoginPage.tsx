import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Field } from '@/components/ui/Field';
import { useAuth } from '@/contexts/AuthContext';
import { toApiError } from '@/api';
import { CruxLogo } from '@/components/ui/CruxLogo';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

type FormValues = z.infer<typeof schema>;

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    try {
      await login(values.email, values.password);
      toast.success('Signed in');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(toApiError(err).message);
    }
  };

  const fillSeed = (email: string, password: string) => {
    setValue('email', email);
    setValue('password', password);
  };

  return (
    <AuthShell
      kicker="Hi!"
      title={
        <>
          Sign in to <span className="text-accent">Crux</span>
        </>
      }
      subtitle="Track manual cases, automation coverage, and execution results in one place."
    >
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field label="Email" error={errors.email?.message} required>
          <Input
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
            leftIcon={<Mail className="h-4 w-4" />}
            invalid={!!errors.email}
            {...register('email')}
          />
        </Field>
        <Field label="Password" error={errors.password?.message} required>
          <Input
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            leftIcon={<Lock className="h-4 w-4" />}
            invalid={!!errors.password}
            {...register('password')}
          />
        </Field>

        <Button type="submit" className="w-full" loading={isSubmitting} rightIcon={<ArrowRight className="h-4 w-4" />}>
          Sign in
        </Button>

        <p className="text-center text-xs text-text-secondary">
          Don't have an account?{' '}
          <Link to="/register" className="font-medium text-accent hover:underline">
            Create one
          </Link>
        </p>

        {/* <div className="rounded-lg border border-border bg-white/[0.02] p-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
            Quick demo accounts
          </p>
          <div className="mt-2 grid gap-1.5 text-xs">
            {[
              { role: 'Admin', email: 'admin@testcases.dev', password: 'Admin@123', tone: 'text-accent' },
              { role: 'QA', email: 'qa@testcases.dev', password: 'Qa@123456', tone: 'text-status-blue' },
              { role: 'Viewer', email: 'viewer@testcases.dev', password: 'Viewer@123', tone: 'text-status-violet' },
            ].map((s) => (
              <button
                key={s.email}
                type="button"
                onClick={() => fillSeed(s.email, s.password)}
                className="flex items-center justify-between gap-3 rounded border border-transparent px-2 py-1.5 text-left hover:border-border hover:bg-white/[0.02]"
              >
                <span className="flex items-center gap-2">
                  <span className={`font-mono text-[10px] uppercase ${s.tone}`}>{s.role}</span>
                  <span className="text-text-secondary">{s.email}</span>
                </span>
                <span className="font-mono text-[10px] text-text-muted">use →</span>
              </button>
            ))}
          </div>
        </div> */}
      </form>
    </AuthShell>
  );
}

export function AuthShell({
  kicker,
  title,
  subtitle,
  children,
}: {
  kicker: string;
  title: React.ReactNode;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden border-r border-border bg-surface/40 lg:block">
        <div className="absolute inset-0 bg-app-radial opacity-90" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <div className="flex items-center gap-3">
            <CruxLogo size={36} />
            <div>
              <div className="text-base font-semibold tracking-tight">Crux</div>
              <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-accent">
                Internal Quality
              </div>
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-semibold leading-tight tracking-tight">
              QA <span className="text-accent">Playbook</span> for teams that ship.
            </h2>
            <p className="mt-3 max-w-md text-sm text-text-secondary">
              Catalog of manual and automated test cases, with full execution and coverage reporting.
              Built for QA engineers who need real visibility.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-3">
              {[
                { k: '140', v: 'Cases tracked' },
                { k: '99%', v: 'Coverage' },
                { k: '24h', v: 'Sync cadence' },
              ].map((s) => (
                <div key={s.v} className="rounded-lg border border-border bg-surface/60 p-3">
                  <div className="text-xl font-semibold tracking-tight text-text-primary">{s.k}</div>
                  <div className="font-mono text-[9px] uppercase tracking-[0.08em] text-text-muted">
                    {s.v}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="font-mono text-[10px] tracking-[0.08em] text-text-muted">
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <CruxLogo size={40} className="mb-4 lg:hidden" />
          <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-accent">{kicker}</div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-text-secondary">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
