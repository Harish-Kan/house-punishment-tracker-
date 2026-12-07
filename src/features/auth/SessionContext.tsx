import { createContext, useContext, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../data';
import { qk } from '../../lib/queries';
import type { Profile } from '../../types/models';

interface SessionValue {
  user: Profile | null;
  loading: boolean;
}

const SessionContext = createContext<SessionValue>({ user: null, loading: true });

export function SessionProvider({ children }: { children: ReactNode }) {
  const { data, isLoading } = useQuery({ queryKey: qk.me, queryFn: () => api.getCurrentUser() });
  return <SessionContext.Provider value={{ user: data ?? null, loading: isLoading }}>{children}</SessionContext.Provider>;
}

export function useSession() {
  return useContext(SessionContext);
}

/** For components that only render behind RequireAuth. */
export function useUser(): Profile {
  const { user } = useSession();
  if (!user) throw new Error('useUser used outside RequireAuth');
  return user;
}
