import { useQueryClient } from '@tanstack/react-query';
import { api } from '../../data';
import { useApiMutation } from '../../lib/queries';

export function useSignIn() {
  return useApiMutation((profileId: string) => api.signIn(profileId));
}

export function useSignUp() {
  return useApiMutation((name: string) => api.signUp(name));
}

export function useSignOut() {
  const qc = useQueryClient();
  return useApiMutation(async () => {
    await api.signOut();
    qc.clear();
  });
}
