import { useQuery } from '@tanstack/react-query';
import { api } from '../../data';
import { qk, useApiMutation } from '../../lib/queries';
import type { Role } from '../../types/models';

export const useMembers = (houseId: string) =>
  useQuery({ queryKey: qk.members(houseId), queryFn: () => api.listMembers(houseId) });

export const useReviewJoin = (houseId: string) =>
  useApiMutation(({ userId, approve }: { userId: string; approve: boolean }) => api.reviewJoin(houseId, userId, approve));

export const useSetRole = (houseId: string) =>
  useApiMutation(({ userId, role }: { userId: string; role: Exclude<Role, 'owner'> }) => api.setRole(houseId, userId, role));

export const useRemoveMember = (houseId: string) =>
  useApiMutation((userId: string) => api.removeMember(houseId, userId));

export const useSetMemberPhoto = (houseId: string) =>
  useApiMutation(({ userId, photoUrl }: { userId: string; photoUrl: string | null }) =>
    api.setMemberPhoto(houseId, userId, photoUrl),
  );
