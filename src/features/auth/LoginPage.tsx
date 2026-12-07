// MOCK LOGIN: pick an existing profile or create one.
// Once Supabase is connected, replace this with Supabase Auth (magic link / Google).

import { useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { api, resetMockData } from '../../data';
import { qk } from '../../lib/queries';
import { StarBadge } from '../../components/StarBadge';
import { Button, Card, ErrorText, Input } from '../../components/ui';
import { useSession } from './SessionContext';
import { useSignIn, useSignUp } from './useAuthActions';

export function LoginPage() {
  const { user } = useSession();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/';
  const profiles = useQuery({ queryKey: qk.profiles, queryFn: () => api.listProfiles() });
  const signIn = useSignIn();
  const signUp = useSignUp();
  const [name, setName] = useState('');

  if (user) return <Navigate to={from} replace />;

  const onCreate = (e: FormEvent) => {
    e.preventDefault();
    signUp.mutate(name, { onSuccess: () => navigate(from, { replace: true }) });
  };

  return (
    <div className="mx-auto max-w-md space-y-4 p-6 pt-16">
      <div className="text-center">
        <div className="flex justify-center">
          <StarBadge size={64} />
        </div>
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.42em]">By order of the house</p>
        <h1 className="mt-1 text-4xl">House Punishment Sheriff's Office</h1>
        <p className="mt-2 text-sm font-semibold uppercase tracking-[0.4em] text-slate-600">Spin the wheel · Face the law</p>
      </div>

      <Card title="Sign in as…">
        <p className="mb-3 text-xs text-slate-500">
          Demo mode: there are no passwords yet. Open a second tab to act as another housemate at the same time.
        </p>
        <div className="grid grid-cols-2 gap-2">
          {profiles.data?.map((p) => (
            <Button
              key={p.id}
              variant="secondary"
              onClick={() => signIn.mutate(p.id, { onSuccess: () => navigate(from, { replace: true }) })}
            >
              {p.displayName}
            </Button>
          ))}
        </div>
        <ErrorText error={signIn.error} />
      </Card>

      <Card title="New here?">
        <form onSubmit={onCreate} className="flex gap-2">
          <Input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} />
          <Button type="submit" loading={signUp.isPending} disabled={!name.trim()}>
            Create
          </Button>
        </form>
        <ErrorText error={signUp.error} />
      </Card>

      <div className="text-center">
        <button
          className="text-xs text-slate-400 underline hover:text-slate-600"
          onClick={() => {
            if (confirm('Delete all local data and restore the demo house?')) {
              resetMockData();
              window.location.reload();
            }
          }}
        >
          Reset demo data
        </button>
      </div>
    </div>
  );
}
