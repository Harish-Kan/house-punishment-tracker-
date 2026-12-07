// Active members with role badges. Owner sees promote/demote; admins see remove (where allowed).

import { Button, Card, ErrorText } from '../../components/ui';
import { canManageRoles, canRemoveMember, canSetPhoto } from '../../lib/permissions';
import type { HouseMember } from '../../types/models';
import { Avatar } from './Avatar';
import { PhotoPicker } from './PhotoPicker';
import { RoleBadge } from './RoleBadge';
import { useMembers, useRemoveMember, useSetRole } from './useMembers';

export function MemberList({ houseId, me, manage = false }: { houseId: string; me: HouseMember; manage?: boolean }) {
  const members = useMembers(houseId);
  const setRole = useSetRole(houseId);
  const remove = useRemoveMember(houseId);
  const active = members.data?.filter((m) => m.status === 'active') ?? [];

  return (
    <Card title={`Members (${active.length})`}>
      <ul className="divide-y divide-slate-100">
        {active.map((m) => (
          <li key={m.userId} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span className="flex items-center gap-2">
              <Avatar name={m.profile.displayName} photoUrl={m.photoUrl} />
              <span className="font-medium">{m.profile.displayName}</span>
              {m.userId === me.userId && <span className="text-xs text-slate-400">(you)</span>}
              <RoleBadge role={m.role} />
            </span>
            <span className="flex flex-wrap items-start gap-1">
              {canSetPhoto(me, m.userId) && (
                <PhotoPicker houseId={houseId} userId={m.userId} hasPhoto={!!m.photoUrl} />
              )}
            {manage && (
              <span className="flex gap-1">
                {canManageRoles(me) && m.role === 'member' && (
                  <Button size="sm" variant="secondary" onClick={() => setRole.mutate({ userId: m.userId, role: 'admin' })}>
                    Make admin
                  </Button>
                )}
                {canManageRoles(me) && m.role === 'admin' && (
                  <Button size="sm" variant="secondary" onClick={() => setRole.mutate({ userId: m.userId, role: 'member' })}>
                    Remove admin
                  </Button>
                )}
                {canRemoveMember(me, m) && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-rose-600"
                    onClick={() => confirm(`Remove ${m.profile.displayName} from the house?`) && remove.mutate(m.userId)}
                  >
                    Remove
                  </Button>
                )}
              </span>
            )}
            </span>
          </li>
        ))}
      </ul>
      <ErrorText error={setRole.error ?? remove.error} />
    </Card>
  );
}
