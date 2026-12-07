import { useQuery } from '@tanstack/react-query';
import { api } from '../../data';
import { qk, useApiMutation } from '../../lib/queries';
import { useMembers } from '../members/useMembers';
import { usePunishments } from '../punishments/usePunishments';

export const useSpins = (houseId: string) =>
  useQuery({ queryKey: qk.spins(houseId), queryFn: () => api.listSpins(houseId) });

export const useMarkDone = () => useApiMutation((spinId: string) => api.markDone(spinId));

export const useReviewSpin = () =>
  useApiMutation(({ spinId, approve, note }: { spinId: string; approve: boolean; note?: string }) =>
    api.reviewSpin(spinId, approve, note),
  );

/** Name / punishment lookups for rendering spins. Removed members still show as "Former member". */
export function useHouseLookup(houseId: string) {
  const members = useMembers(houseId);
  const punishments = usePunishments(houseId);
  return {
    nameOf: (userId: string) => members.data?.find((m) => m.userId === userId)?.profile.displayName ?? 'Former member',
    punishmentOf: (id: string) => punishments.data?.find((p) => p.id === id),
    photoOf: (userId: string) => members.data?.find((m) => m.userId === userId)?.photoUrl ?? null,
  };
}
