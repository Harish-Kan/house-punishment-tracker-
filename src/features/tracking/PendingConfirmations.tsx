// Admin view: confirm or send back punishments that members say they've done.

import { useState } from 'react';
import { Button, Card, EmptyState, ErrorText, Input } from '../../components/ui';
import { timeAgo } from '../../lib/format';
import { useHouseLookup, useReviewSpin, useSpins } from './useSpins';

export function PendingConfirmations({ houseId, myUserId }: { houseId: string; myUserId: string }) {
  const spins = useSpins(houseId);
  const { nameOf, punishmentOf } = useHouseLookup(houseId);
  const review = useReviewSpin();
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const pending = spins.data?.filter((s) => s.status === 'done_pending') ?? [];

  return (
    <Card title="Waiting for confirmation">
      {!pending.length ? (
        <EmptyState>Nothing to confirm.</EmptyState>
      ) : (
        <ul className="divide-y divide-slate-100">
          {pending.map((s) => (
            <li key={s.id} className="py-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm">
                  <strong>{nameOf(s.userId)}</strong>
                  {s.userId === myUserId && <span className="text-xs text-slate-400"> (you)</span>} says they did{' '}
                  <strong>{punishmentOf(s.punishmentId)?.title ?? 'a deleted punishment'}</strong>
                  {s.doneAt && <span className="ml-2 text-xs text-slate-400">{timeAgo(s.doneAt)}</span>}
                </span>
                <span className="flex gap-1">
                  <Button size="sm" onClick={() => review.mutate({ spinId: s.id, approve: true })}>
                    Confirm
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => { setRejecting(s.id); setNote(''); }}>
                    Send back
                  </Button>
                </span>
              </div>
              {rejecting === s.id && (
                <form
                  className="mt-2 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    review.mutate({ spinId: s.id, approve: false, note }, { onSuccess: () => setRejecting(null) });
                  }}
                >
                  <Input placeholder="Why? (optional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={120} />
                  <Button type="submit" size="sm" variant="danger">
                    Send back
                  </Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setRejecting(null)}>
                    Cancel
                  </Button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
      <ErrorText error={review.error} />
    </Card>
  );
}
