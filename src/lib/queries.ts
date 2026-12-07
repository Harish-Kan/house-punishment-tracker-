// Shared TanStack Query helpers.
// Every mutation invalidates all queries on success. The app is small, so this keeps
// every screen consistent without tracking which keys each action touches.

import { useMutation, useQueryClient } from '@tanstack/react-query';

export const qk = {
  me: ['me'] as const,
  profiles: ['profiles'] as const,
  myHouses: ['houses', 'mine'] as const,
  house: (id: string) => ['house', id] as const,
  members: (id: string) => ['house', id, 'members'] as const,
  punishments: (id: string) => ['house', id, 'punishments'] as const,
  spins: (id: string) => ['house', id, 'spins'] as const,
};

export function useApiMutation<TVars, TResult>(fn: (vars: TVars) => Promise<TResult>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => qc.invalidateQueries(),
  });
}
