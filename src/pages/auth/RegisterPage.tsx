import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowRight, Mail, Lock, User as UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Field } from '@/components/ui/Field';
import { useAuth } from '@/contexts/AuthContext';
import { toApiError } from '@/api';
import { AuthShell } from './LoginPage';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .regex(/[A-Z]/, 'Must include an uppercase letter')
    .regex(/[a-z]/, 'Must include a lowercase letter')
    .regex(/[0-9]/, 'Must include a number'),
});

type FormValues = z.infer<typeof schema>;

export function RegisterPage() {
  const { register: signUp } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    try {
      await signUp(values.name, values.email, values.password);
      toast.success('Welcome aboard');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(toApiError(err).message);
    }
  };

  return (
    <AuthShell
      kicker="Create account"
      title={
        <>
          Join to <span className="text-accent">Crux</span>
        </>
      }
      subtitle="Start cataloging your test cases and tracking executions in minutes."
    >
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field label="Full name" error={errors.name?.message} required>
          <Input
            placeholder="Jane QA"
            autoComplete="name"
            leftIcon={<UserIcon className="h-4 w-4" />}
            invalid={!!errors.name}
            {...register('name')}
          />
        </Field>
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
        <Field
          label="Password"
          error={errors.password?.message}
          hint="At least 8 chars, with upper, lower, and a number"
          required
        >
          <Input
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            leftIcon={<Lock className="h-4 w-4" />}
            invalid={!!errors.password}
            {...register('password')}
          />
        </Field>

        <Button type="submit" className="w-full" loading={isSubmitting} rightIcon={<ArrowRight className="h-4 w-4" />}>
          Create account
        </Button>

        <p className="text-center text-xs text-text-secondary">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-accent hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
