// Shared domain types. These mirror the tables in supabase/migrations/0001_init.sql.

export type Role = 'owner' | 'admin' | 'member';
export type MemberStatus = 'pending' | 'active';
export type PunishmentStatus = 'suggested' | 'active' | 'archived';
export type SpinStatus = 'assigned' | 'done_pending' | 'confirmed';

export interface Profile {
  id: string;
  displayName: string;
  createdAt: string;
}

export interface House {
  id: string;
  name: string;
  inviteCode: string;
  createdBy: string;
  createdAt: string;
}

export interface HouseMember {
  houseId: string;
  userId: string;
  role: Role;
  status: MemberStatus;
  joinedAt: string;
  /** Photo on this person's wanted posters in this house (data URL in mock, Storage URL later). */
  photoUrl?: string | null;
  /** Custom text for this person's wanted poster in this house. null = use the defaults. */
  poster?: PosterText | null;
}

/** HouseMember joined with the member's profile, for display. */
export interface MemberWithProfile extends HouseMember {
  profile: Profile;
}

export interface Punishment {
  id: string;
  houseId: string;
  title: string;
  description: string;
  /** Relative chance of landing on this slice. 1 = normal. */
  weight: number;
  status: PunishmentStatus;
  createdBy: string;
  approvedBy: string | null;
  createdAt: string;
}

export interface Spin {
  id: string;
  houseId: string;
  userId: string;
  punishmentId: string;
  status: SpinStatus;
  spunAt: string;
  doneAt: string | null;
  confirmedBy: string | null;
  confirmedAt: string | null;
  /** Set when an admin rejects a completion, explaining why. */
  note: string | null;
  /** The punishment it landed on before its one reroll. null/undefined = reroll not used yet. */
  rerolledFrom?: string | null;
}

/** Editable text on a bounty-board wanted poster. Empty fields fall back to defaults. */
export interface PosterText {
  name: string;
  alias: string;
  tagline: string;
  crime: string;
  footer: string;
}

/** Max length of each poster field (also enforced in the database). */
export const POSTER_LIMITS: Record<keyof PosterText, number> = {
  name: 40,
  alias: 40,
  tagline: 30,
  crime: 200,
  footer: 80,
};

/** A house plus the current user's membership in it. */
export interface HouseWithMembership extends House {
  membership: HouseMember;
}

export interface NewPunishmentInput {
  title: string;
  description: string;
  weight: number;
}
