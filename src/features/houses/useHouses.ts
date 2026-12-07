import { useQuery } from '@tanstack/react-query';
import { api } from '../../data';
import { qk, useApiMutation } from '../../lib/queries';

export const useMyHouses = () => useQuery({ queryKey: qk.myHouses, queryFn: () => api.listMyHouses() });

export const useHouse = (houseId: string) =>
  useQuery({ queryKey: qk.house(houseId), queryFn: () => api.getHouse(houseId), retry: false });

export const useCreateHouse = () => useApiMutation((name: string) => api.createHouse(name));

export const useInvitePreview = (code: string) =>
  useQuery({ queryKey: ['invite', code], queryFn: () => api.previewInvite(code), retry: false });

export const useRequestJoin = () => useApiMutation((code: string) => api.requestJoin(code));

export const useRegenerateInvite = () => useApiMutation((houseId: string) => api.regenerateInviteCode(houseId));

export const useLeaveHouse = () => useApiMutation((houseId: string) => api.leaveHouse(houseId));
