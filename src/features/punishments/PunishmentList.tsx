// What's on the wheel (and, for admins, what's archived).

import { useState } from 'react';
import { Badge, Button, Card, EmptyState, ErrorText } from '../../components/ui';
import { canModerate } from '../../lib/permissions';
import type { HouseMember } from '../../types/models';
import { sliceColor } from '../wheel/wheelMath';
import { useArchivePunishment, usePunishments, useRestorePunishment } from './usePunishments';

export function PunishmentList({ houseId, me }: { houseId: string; me: HouseMember }) {
  const punishments = usePunishments(houseId);
  const archive = useArchivePunishment();
  const restore = useRestorePunishment();
  const [showArchived, setShowArchived] = useState(false);
  const isAdmin = canModerate(me);

  const active = punishments.data?.filter((p) => p.status === 'active') ?? [];
  const archived = punishments.data?.filter((p) => p.status === 'archived') ?? [];
  const totalWeight = active.reduce((s, p) => s + p.weight, 0);

  return (
    <Card
      title={`On the wheel (${active.length})`}
      actions={
        isAdmin && archived.length > 0 ? (
          <Button size="sm" variant="ghost" onClick={() => setShowArchived((v) => !v)}>
            {showArchived ? 'Hide archived' : `Archived (${archived.length})`}
          </Button>
        ) : null
      }
    >
      {!active.length ? (
        <EmptyState>Nothing on the wheel yet.</EmptyState>
      ) : (
        <ul className="divide-y divide-slate-100">
          {active.map((p, i) => (
            <li key={p.id} className="flex items-start justify-between gap-2 py-2">
              <span className="flex items-start gap-2">
                <span className="mt-1.5 h-3 w-3 shrink-0 rounded-full" style={{ background: sliceColor(i) }} />
                <span>
                  <span className="font-medium">{p.title}</span>
                  {p.description && <span className="block text-xs text-slate-500">{p.description}</span>}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className="text-xs text-slate-400" title="Chance of landing here">
                  {Math.round((p.weight / totalWeight) * 100)}%
                </span>
                {isAdmin && (
                  <Button size="sm" variant="ghost" onClick={() => archive.mutate(p.id)}>
                    Archive
                  </Button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}

      {showArchived && (
        <ul className="mt-3 divide-y divide-slate-100 border-t border-slate-200 pt-2">
          {archived.map((p) => (
            <li key={p.id} className="flex items-center justify-between py-2 text-slate-500">
              <span>
                {p.title} <Badge>archived</Badge>
              </span>
              <Button size="sm" variant="secondary" onClick={() => restore.mutate(p.id)}>
                Restore
              </Button>
            </li>
          ))}
        </ul>
      )}
      <ErrorText error={archive.error ?? restore.error} />
    </Card>
  );
}
