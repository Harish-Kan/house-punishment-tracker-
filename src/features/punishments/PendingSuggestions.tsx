import { Button, Card, EmptyState, ErrorText } from '../../components/ui';
import { useMembers } from '../members/useMembers';
import { usePunishments, useReviewPunishment } from './usePunishments';

export function PendingSuggestions({ houseId }: { houseId: string }) {
  const punishments = usePunishments(houseId);
  const members = useMembers(houseId);
  const review = useReviewPunishment();
  const suggested = punishments.data?.filter((p) => p.status === 'suggested') ?? [];
  const nameOf = (id: string) => members.data?.find((m) => m.userId === id)?.profile.displayName ?? 'Someone';

  return (
    <Card title="Suggested punishments">
      {!suggested.length ? (
        <EmptyState>No suggestions waiting.</EmptyState>
      ) : (
        <ul className="divide-y divide-slate-100">
          {suggested.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span>
                <span className="font-medium">{p.title}</span>
                <span className="ml-2 text-xs text-slate-400">×{p.weight} · by {nameOf(p.createdBy)}</span>
                {p.description && <span className="block text-xs text-slate-500">{p.description}</span>}
              </span>
              <span className="flex gap-1">
                <Button size="sm" onClick={() => review.mutate({ id: p.id, approve: true })}>
                  Add to wheel
                </Button>
                <Button size="sm" variant="secondary" onClick={() => review.mutate({ id: p.id, approve: false })}>
                  Reject
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <ErrorText error={review.error} />
    </Card>
  );
}
