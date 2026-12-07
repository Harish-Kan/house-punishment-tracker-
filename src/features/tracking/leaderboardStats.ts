import type { MemberWithProfile, Spin } from '../../types/models';

export interface LeaderboardRow {
  userId: string;
  name: string;
  total: number;
  open: number;
  confirmed: number;
}

/** Per-member counts, most punished first. Pure so it can be unit tested. */
export function buildLeaderboard(members: MemberWithProfile[], spins: Spin[]): LeaderboardRow[] {
  return members
    .filter((m) => m.status === 'active')
    .map((m) => {
      const mine = spins.filter((s) => s.userId === m.userId);
      return {
        userId: m.userId,
        name: m.profile.displayName,
        total: mine.length,
        open: mine.filter((s) => s.status !== 'confirmed').length,
        confirmed: mine.filter((s) => s.status === 'confirmed').length,
      };
    })
    .sort((a, b) => b.total - a.total || b.open - a.open || a.name.localeCompare(b.name));
}
