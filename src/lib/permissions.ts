// Pure permission rules, shared by the UI (to show/hide controls) and mockApi (to enforce).
// The Supabase RLS policies + RPCs in supabase/migrations encode the same rules.

import type { HouseMember, Role } from '../types/models';

const isActive = (m: HouseMember | undefined): m is HouseMember => !!m && m.status === 'active';

export const isAdminRole = (role: Role) => role === 'owner' || role === 'admin';

export function canViewHouse(me: HouseMember | undefined): boolean {
  return isActive(me);
}

/** Approve/reject join requests, punishment suggestions and completions; manage invite code. */
export function canModerate(me: HouseMember | undefined): boolean {
  return isActive(me) && isAdminRole(me.role);
}

/** Only the owner promotes/demotes admins. */
export function canManageRoles(me: HouseMember | undefined): boolean {
  return isActive(me) && me.role === 'owner';
}

export function canRemoveMember(me: HouseMember | undefined, target: HouseMember): boolean {
  if (!canModerate(me) || me!.userId === target.userId) return false;
  if (target.role === 'owner') return false;
  if (target.role === 'admin') return me!.role === 'owner';
  return true;
}

/** You can change your own wanted-poster photo; admins can change anyone's. */
export function canSetPhoto(me: HouseMember | undefined, targetUserId: string): boolean {
  return isActive(me) && (me.userId === targetUserId || isAdminRole(me.role));
}

export function canSpin(me: HouseMember | undefined): boolean {
  return isActive(me);
}
