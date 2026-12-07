import { useMembers } from '../members/useMembers';
import { usePunishments } from '../punishments/usePunishments';
import { useSpins } from '../tracking/useSpins';

/** Badge counts for things admins need to act on. */
export function useAdminCounts(houseId: string, enabled: boolean) {
  const members = useMembers(houseId);
  const punishments = usePunishments(houseId);
  const spins = useSpins(houseId);
  if (!enabled) return { joins: 0, suggestions: 0, confirmations: 0, total: 0 };
  const joins = members.data?.filter((m) => m.status === 'pending').length ?? 0;
  const suggestions = punishments.data?.filter((p) => p.status === 'suggested').length ?? 0;
  const confirmations = spins.data?.filter((s) => s.status === 'done_pending').length ?? 0;
  return { joins, suggestions, confirmations, total: joins + suggestions + confirmations };
}
