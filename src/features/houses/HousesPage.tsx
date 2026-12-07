import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHeading } from '../../components/PageHeading';
import { Badge, Button, Card, EmptyState, ErrorText, Input } from '../../components/ui';
import { useCreateHouse, useMyHouses } from './useHouses';
import { RoleBadge } from '../members/RoleBadge';

export function HousesPage() {
  const houses = useMyHouses();
  const create = useCreateHouse();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');

  const onCreate = (e: FormEvent) => {
    e.preventDefault();
    create.mutate(name, { onSuccess: (h) => navigate(`/house/${h.id}`) });
  };
  const onJoin = (e: FormEvent) => {
    e.preventDefault();
    if (code.trim()) navigate(`/join/${code.trim().toUpperCase()}`);
  };

  return (
    <div className="space-y-4">
      <PageHeading kicker="By order of the territory" title="Your Houses" />

      <Card>
        {houses.isLoading ? (
          <p className="text-sm text-slate-500">Loading…</p>
        ) : !houses.data?.length ? (
          <EmptyState>You're not in any houses yet. Create one or join with an invite code.</EmptyState>
        ) : (
          <ul className="divide-y divide-slate-100">
            {houses.data.map((h) => (
              <li key={h.id} className="flex items-center justify-between py-3">
                {h.membership.status === 'active' ? (
                  <Link to={`/house/${h.id}`} className="font-medium text-indigo-700 hover:underline">
                    {h.name}
                  </Link>
                ) : (
                  <span className="font-medium text-slate-500">{h.name}</span>
                )}
                {h.membership.status === 'pending' ? (
                  <Badge tone="amber">Waiting for approval</Badge>
                ) : (
                  <RoleBadge role={h.membership.role} />
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Create a house">
          <form onSubmit={onCreate} className="space-y-2">
            <Input placeholder="e.g. 42 Maple St" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
            <Button type="submit" className="w-full" loading={create.isPending} disabled={!name.trim()}>
              Create house
            </Button>
          </form>
          <ErrorText error={create.error} />
        </Card>

        <Card title="Join a house">
          <form onSubmit={onJoin} className="space-y-2">
            <Input
              placeholder="Invite code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="uppercase tracking-widest"
              maxLength={6}
            />
            <Button type="submit" variant="secondary" className="w-full" disabled={!code.trim()}>
              Continue
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
