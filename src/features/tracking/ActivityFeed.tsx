// Who got what, newest first. Visible to every member.

import { useState } from 'react';
import { Button, Card, EmptyState } from '../../components/ui';
import { timeAgo } from '../../lib/format';
import { SpinStatusBadge } from './SpinStatusBadge';
import { useHouseLookup, useSpins } from './useSpins';

const PAGE = 15;

export function ActivityFeed({ houseId }: { houseId: string }) {
  const spins = useSpins(houseId);
  const { nameOf, punishmentOf } = useHouseLookup(houseId);
  const [limit, setLimit] = useState(PAGE);
  const all = spins.data ?? [];

  return (
    <Card title="House activity">
      {!all.length ? (
        <EmptyState>No one has spun yet.</EmptyState>
      ) : (
        <ul className="divide-y divide-slate-100">
          {all.slice(0, limit).map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <span>
                <strong>{nameOf(s.userId)}</strong> got{' '}
                <strong className="text-indigo-700">{punishmentOf(s.punishmentId)?.title ?? 'a deleted punishment'}</strong>
                {s.rerolledFrom && (
                  <span className="ml-1 italic text-slate-600">
                    (rerolled from {punishmentOf(s.rerolledFrom)?.title ?? 'a deleted punishment'})
                  </span>
                )}
                <span className="ml-2 text-xs text-slate-400">{timeAgo(s.spunAt)}</span>
              </span>
              <SpinStatusBadge status={s.status} />
            </li>
          ))}
        </ul>
      )}
      {all.length > limit && (
        <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={() => setLimit((l) => l + PAGE)}>
          Show more
        </Button>
      )}
    </Card>
  );
}
