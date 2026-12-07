import { Badge } from '../../components/ui';
import type { SpinStatus } from '../../types/models';

export function SpinStatusBadge({ status }: { status: SpinStatus }) {
  if (status === 'confirmed') return <Badge tone="green">✓ Done</Badge>;
  if (status === 'done_pending') return <Badge tone="amber">Awaiting confirmation</Badge>;
  return <Badge tone="rose">To do</Badge>;
}
