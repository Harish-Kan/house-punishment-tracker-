import { Badge } from '../../components/ui';
import type { Role } from '../../types/models';

export function RoleBadge({ role }: { role: Role }) {
  if (role === 'owner') return <Badge tone="purple">👑 Owner</Badge>;
  if (role === 'admin') return <Badge tone="indigo">Admin</Badge>;
  return <Badge>Member</Badge>;
}
