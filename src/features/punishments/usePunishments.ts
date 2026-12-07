import { useQuery } from '@tanstack/react-query';
import { api } from '../../data';
import { qk, useApiMutation } from '../../lib/queries';
import type { NewPunishmentInput } from '../../types/models';

export const usePunishments = (houseId: string) =>
  useQuery({ queryKey: qk.punishments(houseId), queryFn: () => api.listPunishments(houseId) });

export const useSuggestPunishment = (houseId: string) =>
  useApiMutation((input: NewPunishmentInput) => api.suggestPunishment(houseId, input));

export const useReviewPunishment = () =>
  useApiMutation(({ id, approve }: { id: string; approve: boolean }) => api.reviewPunishment(id, approve));

export const useArchivePunishment = () => useApiMutation((id: string) => api.archivePunishment(id));

export const useRestorePunishment = () => useApiMutation((id: string) => api.restorePunishment(id));
