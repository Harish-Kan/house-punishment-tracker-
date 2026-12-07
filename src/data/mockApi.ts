// localStorage-backed implementation of DataApi.
// It enforces the same rules the Supabase RLS policies + RPCs will, so the UI
// is built against real permission behaviour from day one.
//
// Storage split:
//   - the "database" lives in localStorage (shared by every tab)
//   - the signed-in user lives in sessionStorage (per tab), so you can open
//     two tabs as two different housemates.

import type { DataApi } from './api';
import type {
  House,
  HouseMember,
  HouseWithMembership,
  MemberWithProfile,
  Profile,
  Punishment,
  PosterText,
  Spin,
} from '../types/models';
import { POSTER_LIMITS } from '../types/models';
import { canManageRoles, canModerate, canRemoveMember, canSetPhoto, canSpin, canViewHouse } from '../lib/permissions';
import { generateInviteCode, normalizeInviteCode } from '../lib/inviteCode';
import { newId, weightedPick } from '../lib/random';
import { buildSeed } from './seed';

// Bump the version when the seed data changes so browsers drop the old copy.
export const DB_KEY = 'hpt:db:v4';
const SESSION_KEY = 'hpt:session:v1';

export interface MockDb {
  profiles: Profile[];
  houses: House[];
  members: HouseMember[];
  punishments: Punishment[];
  spins: Spin[];
}

const emptyDb = (): MockDb => ({ profiles: [], houses: [], members: [], punishments: [], spins: [] });

export interface MockApiOptions {
  db?: Storage;
  session?: Storage;
  /** Seed demo data when the db is empty. */
  seed?: boolean;
  rand?: () => number;
}

export function createMockApi(opts: MockApiOptions = {}): DataApi {
  const dbStore = opts.db ?? localStorage;
  const sessionStore = opts.session ?? sessionStorage;
  const rand = opts.rand ?? Math.random;

  // ---------- storage helpers ----------
  function load(): MockDb {
    const raw = dbStore.getItem(DB_KEY);
    if (raw) return { ...emptyDb(), ...(JSON.parse(raw) as MockDb) };
    const fresh = opts.seed === false ? emptyDb() : buildSeed();
    save(fresh);
    return fresh;
  }
  function save(db: MockDb) {
    dbStore.setItem(DB_KEY, JSON.stringify(db));
  }
  /** Read-modify-write in one step. */
  function mutate<T>(fn: (db: MockDb) => T): T {
    const db = load();
    const result = fn(db);
    save(db);
    return result;
  }
  const now = () => new Date().toISOString();

  // ---------- auth helpers ----------
  function currentUserId(): string | null {
    return sessionStore.getItem(SESSION_KEY);
  }
  function requireUser(db: MockDb): Profile {
    const id = currentUserId();
    const user = id ? db.profiles.find((p) => p.id === id) : undefined;
    if (!user) throw new Error('You need to sign in first.');
    return user;
  }
  function membership(db: MockDb, houseId: string, userId: string) {
    return db.members.find((m) => m.houseId === houseId && m.userId === userId);
  }
  /** Current user's active membership, or throws. */
  function requireMember(db: MockDb, houseId: string): HouseMember {
    const me = requireUser(db);
    const m = membership(db, houseId, me.id);
    if (!canViewHouse(m)) throw new Error("You're not a member of this house.");
    return m!;
  }
  function requireModerator(db: MockDb, houseId: string): HouseMember {
    const m = requireMember(db, houseId);
    if (!canModerate(m)) throw new Error('Only admins can do that.');
    return m;
  }
  function findHouse(db: MockDb, houseId: string): House {
    const h = db.houses.find((x) => x.id === houseId);
    if (!h) throw new Error('House not found.');
    return h;
  }
  function findPunishment(db: MockDb, id: string): Punishment {
    const p = db.punishments.find((x) => x.id === id);
    if (!p) throw new Error('Punishment not found.');
    return p;
  }
  function findSpin(db: MockDb, id: string): Spin {
    const s = db.spins.find((x) => x.id === id);
    if (!s) throw new Error('Spin not found.');
    return s;
  }
  function uniqueInviteCode(db: MockDb): string {
    let code: string;
    do code = generateInviteCode();
    while (db.houses.some((h) => h.inviteCode === code));
    return code;
  }

  // Wrap sync logic in a promise so callers always get async behaviour (like the real backend).
  const run = <T>(fn: () => T): Promise<T> => {
    try {
      return Promise.resolve(fn());
    } catch (e) {
      return Promise.reject(e);
    }
  };

  return {
    // ================= auth =================
    listProfiles: () => run(() => [...load().profiles].sort((a, b) => a.displayName.localeCompare(b.displayName))),

    signIn: (profileId) =>
      run(() => {
        const p = load().profiles.find((x) => x.id === profileId);
        if (!p) throw new Error('Profile not found.');
        sessionStore.setItem(SESSION_KEY, p.id);
        return p;
      }),

    signUp: (displayName) =>
      run(() => {
        const name = displayName.trim();
        if (!name) throw new Error('Enter a name.');
        const profile = mutate((db) => {
          if (db.profiles.some((p) => p.displayName.toLowerCase() === name.toLowerCase()))
            throw new Error('That name is taken.');
          const p: Profile = { id: newId(), displayName: name, createdAt: now() };
          db.profiles.push(p);
          return p;
        });
        sessionStore.setItem(SESSION_KEY, profile.id);
        return profile;
      }),

    getCurrentUser: () =>
      run(() => {
        const id = currentUserId();
        return id ? (load().profiles.find((p) => p.id === id) ?? null) : null;
      }),

    signOut: () => run(() => sessionStore.removeItem(SESSION_KEY)),

    // ================= houses =================
    listMyHouses: () =>
      run(() => {
        const db = load();
        const me = requireUser(db);
        return db.members
          .filter((m) => m.userId === me.id)
          .map((m): HouseWithMembership => ({ ...findHouse(db, m.houseId), membership: m }))
          .sort((a, b) => a.name.localeCompare(b.name));
      }),

    createHouse: (name) =>
      run(() =>
        mutate((db) => {
          const me = requireUser(db);
          const trimmed = name.trim();
          if (!trimmed) throw new Error('Give your house a name.');
          const house: House = {
            id: newId(),
            name: trimmed,
            inviteCode: uniqueInviteCode(db),
            createdBy: me.id,
            createdAt: now(),
          };
          db.houses.push(house);
          db.members.push({ houseId: house.id, userId: me.id, role: 'owner', status: 'active', joinedAt: now() });
          return house;
        }),
      ),

    getHouse: (houseId) =>
      run(() => {
        const db = load();
        const m = requireMember(db, houseId);
        return { ...findHouse(db, houseId), membership: m };
      }),

    regenerateInviteCode: (houseId) =>
      run(() =>
        mutate((db) => {
          requireModerator(db, houseId);
          const house = findHouse(db, houseId);
          house.inviteCode = uniqueInviteCode(db);
          return house.inviteCode;
        }),
      ),

    previewInvite: (code) =>
      run(() => {
        const db = load();
        requireUser(db);
        const house = db.houses.find((h) => h.inviteCode === normalizeInviteCode(code));
        if (!house) throw new Error('That invite code is not valid.');
        return { houseId: house.id, houseName: house.name };
      }),

    requestJoin: (code) =>
      run(() =>
        mutate((db) => {
          const me = requireUser(db);
          const house = db.houses.find((h) => h.inviteCode === normalizeInviteCode(code));
          if (!house) throw new Error('That invite code is not valid.');
          const existing = membership(db, house.id, me.id);
          if (existing?.status === 'active') throw new Error("You're already in this house.");
          if (existing?.status === 'pending') throw new Error('Your request is already waiting for approval.');
          db.members.push({ houseId: house.id, userId: me.id, role: 'member', status: 'pending', joinedAt: now() });
          return { houseId: house.id };
        }),
      ),

    // ================= members =================
    listMembers: (houseId) =>
      run(() => {
        const db = load();
        requireMember(db, houseId);
        const rank = { owner: 0, admin: 1, member: 2 } as const;
        return db.members
          .filter((m) => m.houseId === houseId)
          .map((m): MemberWithProfile => ({ ...m, profile: db.profiles.find((p) => p.id === m.userId)! }))
          .sort((a, b) => rank[a.role] - rank[b.role] || a.profile.displayName.localeCompare(b.profile.displayName));
      }),

    reviewJoin: (houseId, userId, approve) =>
      run(() =>
        mutate((db) => {
          requireModerator(db, houseId);
          const target = membership(db, houseId, userId);
          if (!target || target.status !== 'pending') throw new Error('No pending request from that user.');
          if (approve) {
            target.status = 'active';
            target.joinedAt = now();
          } else {
            db.members = db.members.filter((m) => m !== target);
          }
        }),
      ),

    setRole: (houseId, userId, role) =>
      run(() =>
        mutate((db) => {
          const me = requireMember(db, houseId);
          if (!canManageRoles(me)) throw new Error('Only the house owner can change roles.');
          if ((role as string) === 'owner') throw new Error('Ownership cannot be transferred here.');
          const target = membership(db, houseId, userId);
          if (!target || target.status !== 'active') throw new Error('That person is not an active member.');
          if (target.role === 'owner') throw new Error("The owner's role cannot be changed.");
          target.role = role;
        }),
      ),

    removeMember: (houseId, userId) =>
      run(() =>
        mutate((db) => {
          const me = requireMember(db, houseId);
          const target = membership(db, houseId, userId);
          if (!target) throw new Error('That person is not in this house.');
          if (!canRemoveMember(me, target)) throw new Error("You can't remove that person.");
          db.members = db.members.filter((m) => m !== target);
        }),
      ),

    setMemberPhoto: (houseId, userId, photoUrl) =>
      run(() =>
        mutate((db) => {
          const me = requireMember(db, houseId);
          if (!canSetPhoto(me, userId)) throw new Error('You can only change your own photo.');
          const target = membership(db, houseId, userId);
          if (!target || target.status !== 'active') throw new Error('That person is not an active member.');
          if (photoUrl !== null) {
            if (!photoUrl.startsWith('data:image/')) throw new Error('That is not an image.');
            if (photoUrl.length > 400_000) throw new Error('That photo is too big.');
          }
          target.photoUrl = photoUrl;
        }),
      ),

    leaveHouse: (houseId) =>
      run(() =>
        mutate((db) => {
          const me = requireUser(db);
          const m = membership(db, houseId, me.id);
          if (!m) throw new Error("You're not in this house.");
          if (m.role === 'owner') throw new Error("The owner can't leave their own house.");
          db.members = db.members.filter((x) => x !== m);
        }),
      ),

    // ================= punishments =================
    listPunishments: (houseId) =>
      run(() => {
        const db = load();
        requireMember(db, houseId);
        return db.punishments
          .filter((p) => p.houseId === houseId)
          .sort((a, b) => a.title.localeCompare(b.title));
      }),

    suggestPunishment: (houseId, input) =>
      run(() =>
        mutate((db) => {
          const me = requireMember(db, houseId);
          const title = input.title.trim();
          if (!title) throw new Error('Give the punishment a title.');
          if (title.length > 60) throw new Error('Keep the title under 60 characters.');
          const weight = Math.round(input.weight);
          if (!(weight >= 1 && weight <= 10)) throw new Error('Weight must be between 1 and 10.');
          const isMod = canModerate(me);
          const p: Punishment = {
            id: newId(),
            houseId,
            title,
            description: input.description.trim(),
            weight,
            status: isMod ? 'active' : 'suggested',
            createdBy: me.userId,
            approvedBy: isMod ? me.userId : null,
            createdAt: now(),
          };
          db.punishments.push(p);
          return p;
        }),
      ),

    reviewPunishment: (punishmentId, approve) =>
      run(() =>
        mutate((db) => {
          const p = findPunishment(db, punishmentId);
          const me = requireModerator(db, p.houseId);
          if (p.status !== 'suggested') throw new Error('That punishment is not waiting for review.');
          if (approve) {
            p.status = 'active';
            p.approvedBy = me.userId;
          } else {
            db.punishments = db.punishments.filter((x) => x !== p);
          }
        }),
      ),

    archivePunishment: (punishmentId) =>
      run(() =>
        mutate((db) => {
          const p = findPunishment(db, punishmentId);
          requireModerator(db, p.houseId);
          p.status = 'archived';
        }),
      ),

    restorePunishment: (punishmentId) =>
      run(() =>
        mutate((db) => {
          const p = findPunishment(db, punishmentId);
          requireModerator(db, p.houseId);
          if (p.status !== 'archived') throw new Error('Only archived punishments can be restored.');
          p.status = 'active';
        }),
      ),

    // ================= spins =================
    spin: (houseId) =>
      run(() =>
        mutate((db) => {
          const me = requireMember(db, houseId);
          if (!canSpin(me)) throw new Error("You can't spin in this house.");
          const active = db.punishments.filter((p) => p.houseId === houseId && p.status === 'active');
          if (active.length === 0) throw new Error('The wheel is empty. Add some punishments first.');
          const picked = weightedPick(active, rand);
          const spin: Spin = {
            id: newId(),
            houseId,
            userId: me.userId,
            punishmentId: picked.id,
            status: 'assigned',
            spunAt: now(),
            doneAt: null,
            confirmedBy: null,
            confirmedAt: null,
            note: null,
            rerolledFrom: null,
          };
          db.spins.push(spin);
          return spin;
        }),
      ),

    listSpins: (houseId) =>
      run(() => {
        const db = load();
        requireMember(db, houseId);
        return db.spins
          .filter((s) => s.houseId === houseId)
          .sort((a, b) => b.spunAt.localeCompare(a.spunAt));
      }),

    reroll: (spinId) =>
      run(() =>
        mutate((db) => {
          const s = findSpin(db, spinId);
          const me = requireMember(db, s.houseId);
          if (s.userId !== me.userId) throw new Error('You can only reroll your own punishments.');
          if (s.status !== 'assigned') throw new Error("You can only reroll a punishment you haven't done yet.");
          if (s.rerolledFrom) throw new Error("You've already used your reroll on this one.");
          const active = db.punishments.filter((p) => p.houseId === s.houseId && p.status === 'active');
          if (active.length === 0) throw new Error('The wheel is empty.');
          const others = active.filter((p) => p.id !== s.punishmentId);
          const picked = weightedPick(others.length ? others : active, rand);
          s.rerolledFrom = s.punishmentId;
          s.punishmentId = picked.id;
          s.spunAt = now();
          s.note = null;
          return { ...s };
        }),
      ),

    markDone: (spinId) =>
      run(() =>
        mutate((db) => {
          const s = findSpin(db, spinId);
          const me = requireMember(db, s.houseId);
          if (s.userId !== me.userId) throw new Error('You can only complete your own punishments.');
          if (s.status !== 'assigned') throw new Error('That punishment is not open.');
          s.status = 'done_pending';
          s.doneAt = now();
          s.note = null;
        }),
      ),

    reviewSpin: (spinId, approve, note) =>
      run(() =>
        mutate((db) => {
          const s = findSpin(db, spinId);
          const me = requireModerator(db, s.houseId);
          if (s.status !== 'done_pending') throw new Error('That punishment is not waiting for confirmation.');
          if (approve) {
            s.status = 'confirmed';
            s.confirmedBy = me.userId;
            s.confirmedAt = now();
          } else {
            s.status = 'assigned';
            s.doneAt = null;
            s.note = note?.trim() || 'Rejected by an admin. Do it properly!';
          }
        }),
      ),

    updatePoster: (houseId, userId, poster) =>
      run(() =>
        mutate((db) => {
          requireMember(db, houseId);
          const target = membership(db, houseId, userId);
          if (!target || target.status !== 'active') throw new Error('That person is not an active member.');
          if (poster === null) {
            target.poster = null;
            return;
          }
          const clean = {} as PosterText;
          for (const key of Object.keys(POSTER_LIMITS) as (keyof PosterText)[]) {
            const value = (poster[key] ?? '').trim();
            if (value.length > POSTER_LIMITS[key]) throw new Error(`The ${key} can be at most ${POSTER_LIMITS[key]} characters.`);
            clean[key] = value;
          }
          target.poster = clean;
        }),
      ),
  };
}
