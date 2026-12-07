import { Button, Card, EmptyState, ErrorText } from '../../components/ui';
import { useMembers, useReviewJoin } from './useMembers';

export function PendingRequests({ houseId }: { houseId: string }) {
  const members = useMembers(houseId);
  const review = useReviewJoin(houseId);
  const pending = members.data?.filter((m) => m.status === 'pending') ?? [];

  return (
    <Card title="Join requests">
      {!pending.length ? (
        <EmptyState>No one is waiting to join.</EmptyState>
      ) : (
        <ul className="divide-y divide-slate-100">
          {pending.map((m) => (
            <li key={m.userId} className="flex items-center justify-between py-2">
              <span className="font-medium">{m.profile.displayName}</span>
              <span className="flex gap-1">
                <Button size="sm" onClick={() => review.mutate({ userId: m.userId, approve: true })}>
                  Approve
                </Button>
                <Button size="sm" variant="secondary" onClick={() => review.mutate({ userId: m.userId, approve: false })}>
                  Decline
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
