import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="grid min-h-[80vh] place-items-center text-center">
      <div className="space-y-4">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent/10 text-accent">
          <Compass className="h-6 w-6" />
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-accent">404</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Lost in the suite</h1>
          <p className="mt-1 text-sm text-text-secondary">This page doesn't exist or has been archived.</p>
        </div>
        <Link to="/dashboard">
          <Button leftIcon={<ArrowLeft className="h-4 w-4" />}>Back to dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
