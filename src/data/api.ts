// The single contract between the UI and storage.
// mockApi.ts implements it with localStorage today; supabaseApi.ts will implement it later.
// Every method is async and throws an Error with a readable message on failure.

import type {
  House,
  HouseWithMembership,
  MemberWithProfile,
  NewPunishmentInput,
  Profile,
  Punishment,
  Role,
  PosterText,
  Spin,
} from '../types/models';

export interface DataApi {
  // ---- auth ----
  /** All profiles (mock only: powers the "sign in as" switcher). */
  listProfiles(): Promise<Profile[]>;
  signIn(profileId: string): Promise<Profile>;
  signUp(displayName: string): Promise<Profile>;
  getCurrentUser(): Promise<Profile | null>;
  signOut(): Promise<void>;

  // ---- houses ----
  /** Houses the current user belongs to (active or pending). */
  listMyHouses(): Promise<HouseWithMembership[]>;
  createHouse(name: string): Promise<House>;
  /** Only returns the house if the current user is an active member. */
  getHouse(houseId: string): Promise<HouseWithMembership>;
  /** Admin only. */
  regenerateInviteCode(houseId: string): Promise<string>;
  /** Look up a house name by code (so the join page can show it). */
  previewInvite(code: string): Promise<{ houseId: string; houseName: string }>;
  /** Creates a pending membership for the current user. */
  requestJoin(code: string): Promise<{ houseId: string }>;

  // ---- members ----
  listMembers(houseId: string): Promise<MemberWithProfile[]>;
  /** Admin only. approve → active; reject → membership deleted. */
  reviewJoin(houseId: string, userId: string, approve: boolean): Promise<void>;
  /** Owner only. Cannot assign or change 'owner'. */
  setRole(houseId: string, userId: string, role: Exclude<Role, 'owner'>): Promise<void>;
  /** Admin only. Owner can remove anyone but themself; admins can remove members only. */
  removeMember(houseId: string, userId: string): Promise<void>;
  /** Yourself, or anyone if you're an admin. null removes the photo. */
  setMemberPhoto(houseId: string, userId: string, photoUrl: string | null): Promise<void>;
  /** Any non-owner member can leave. */
  leaveHouse(houseId: string): Promise<void>;

  // ---- punishments ----
  listPunishments(houseId: string): Promise<Punishment[]>;
  /** Members create 'suggested'; admins create 'active' directly. */
  suggestPunishment(houseId: string, input: NewPunishmentInput): Promise<Punishment>;
  /** Admin only. approve → active; reject → deleted. */
  reviewPunishment(punishmentId: string, approve: boolean): Promise<void>;
  /** Admin only. Takes it off the wheel; history stays intact. */
  archivePunishment(punishmentId: string): Promise<void>;
  /** Admin only. Puts an archived punishment back on the wheel. */
  restorePunishment(punishmentId: string): Promise<void>;

  // ---- spins ----
  /** Picks the result server-side (weighted random) and records it for the current user. */
  spin(houseId: string): Promise<Spin>;
  listSpins(houseId: string): Promise<Spin[]>;
  /**
   * Re-spin an open punishment. Only the spinner, only while 'assigned', and only once per spin.
   * Lands on a different punishment whenever the wheel has more than one.
   */
  reroll(spinId: string): Promise<Spin>;
  /** Only the spinner, only from 'assigned'. */
  markDone(spinId: string): Promise<void>;
  /** Admin only, only from 'done_pending'. Reject sends it back to 'assigned' with a note. */
  reviewSpin(spinId: string, approve: boolean, note?: string): Promise<void>;
  /** Any active member can customise anyone's wanted poster. null resets it to the defaults. */
  updatePoster(houseId: string, userId: string, poster: PosterText | null): Promise<void>;
}
