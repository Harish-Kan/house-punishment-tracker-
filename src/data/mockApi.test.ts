import { beforeEach, describe, expect, it } from 'vitest';
import type { DataApi } from './api';
import { createMockApi } from './mockApi';

class MemoryStorage implements Storage {
  private m = new Map<string, string>();
  get length() { return this.m.size; }
  clear() { this.m.clear(); }
  getItem(k: string) { return this.m.get(k) ?? null; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  removeItem(k: string) { this.m.delete(k); }
  setItem(k: string, v: string) { this.m.set(k, v); }
}

/** Several "browser tabs" (one per user) sharing one database. */
function setup() {
  const db = new MemoryStorage();
  const as = () => createMockApi({ db, session: new MemoryStorage(), seed: false, rand: () => 0 });
  return { as };
}

describe('mockApi', () => {
  let owner: DataApi, bob: DataApi, carol: DataApi, outsider: DataApi;
  let houseId: string;
  let ids: Record<string, string>;

  beforeEach(async () => {
    const { as } = setup();
    [owner, bob, carol, outsider] = [as(), as(), as(), as()];
    ids = {
      owner: (await owner.signUp('Owner')).id,
      bob: (await bob.signUp('Bob')).id,
      carol: (await carol.signUp('Carol')).id,
      outsider: (await outsider.signUp('Outsider')).id,
    };
    const house = await owner.createHouse('Test House');
    houseId = house.id;
    for (const u of [bob, carol]) await u.requestJoin(house.inviteCode.toLowerCase());
    await owner.reviewJoin(houseId, ids.bob, true);
    await owner.reviewJoin(houseId, ids.carol, true);
  });

  describe('houses & membership', () => {
    it('creator becomes owner', async () => {
      const h = await owner.getHouse(houseId);
      expect(h.membership.role).toBe('owner');
    });

    it('pending members cannot see the house until approved', async () => {
      const { inviteCode } = await owner.getHouse(houseId);
      await outsider.requestJoin(inviteCode);
      await expect(outsider.getHouse(houseId)).rejects.toThrow(/not a member/);
      await expect(outsider.listSpins(houseId)).rejects.toThrow(/not a member/);
      await owner.reviewJoin(houseId, ids.outsider, true);
      await expect(outsider.getHouse(houseId)).resolves.toBeTruthy();
    });

    it('rejects bad / duplicate join requests', async () => {
      await expect(outsider.requestJoin('NOPE00')).rejects.toThrow(/not valid/);
      const { inviteCode } = await owner.getHouse(houseId);
      await expect(bob.requestJoin(inviteCode)).rejects.toThrow(/already/);
    });

    it('regenerating the code invalidates the old one', async () => {
      const { inviteCode: old } = await owner.getHouse(houseId);
      const fresh = await owner.regenerateInviteCode(houseId);
      expect(fresh).not.toBe(old);
      await expect(outsider.requestJoin(old)).rejects.toThrow(/not valid/);
      await expect(bob.regenerateInviteCode(houseId)).rejects.toThrow(/admins/);
    });
  });

  describe('roles', () => {
    it('only the owner can promote, and admins then gain moderation', async () => {
      await expect(bob.setRole(houseId, ids.carol, 'admin')).rejects.toThrow(/owner/);
      await owner.setRole(houseId, ids.bob, 'admin');
      await expect(bob.setRole(houseId, ids.carol, 'admin')).rejects.toThrow(/owner/);
      await expect(bob.regenerateInviteCode(houseId)).resolves.toBeTruthy();
    });

    it("owner's role can't be changed and owner can't leave", async () => {
      await expect(owner.setRole(houseId, ids.owner, 'member')).rejects.toThrow();
      await expect(owner.leaveHouse(houseId)).rejects.toThrow();
    });

    it('admins can remove members but not other admins or the owner', async () => {
      await owner.setRole(houseId, ids.bob, 'admin');
      await owner.setRole(houseId, ids.carol, 'admin');
      await expect(bob.removeMember(houseId, ids.carol)).rejects.toThrow();
      await expect(bob.removeMember(houseId, ids.owner)).rejects.toThrow();
      await owner.setRole(houseId, ids.carol, 'member');
      await bob.removeMember(houseId, ids.carol);
      await expect(carol.getHouse(houseId)).rejects.toThrow(/not a member/);
    });
  });

  describe('punishments', () => {
    it('member suggestions need approval; admin additions go live', async () => {
      const s = await bob.suggestPunishment(houseId, { title: 'Dishes', description: '', weight: 1 });
      expect(s.status).toBe('suggested');
      const a = await owner.suggestPunishment(houseId, { title: 'Bins', description: '', weight: 2 });
      expect(a.status).toBe('active');
      await expect(bob.reviewPunishment(s.id, true)).rejects.toThrow(/admins/);
      await owner.reviewPunishment(s.id, true);
      const all = await bob.listPunishments(houseId);
      expect(all.filter((p) => p.status === 'active')).toHaveLength(2);
    });

    it('validates input', async () => {
      await expect(owner.suggestPunishment(houseId, { title: ' ', description: '', weight: 1 })).rejects.toThrow();
      await expect(owner.suggestPunishment(houseId, { title: 'x', description: '', weight: 0 })).rejects.toThrow();
    });
  });

  describe('spins', () => {
    it('cannot spin an empty wheel; outsiders cannot spin', async () => {
      await expect(bob.spin(houseId)).rejects.toThrow(/empty/);
      await owner.suggestPunishment(houseId, { title: 'Dishes', description: '', weight: 1 });
      await expect(outsider.spin(houseId)).rejects.toThrow(/not a member/);
    });

    it('only picks active punishments', async () => {
      const archived = await owner.suggestPunishment(houseId, { title: 'A', description: '', weight: 1 });
      await owner.archivePunishment(archived.id);
      await bob.suggestPunishment(houseId, { title: 'Suggested', description: '', weight: 1 });
      const live = await owner.suggestPunishment(houseId, { title: 'Z', description: '', weight: 1 });
      for (let i = 0; i < 5; i++) expect((await carol.spin(houseId)).punishmentId).toBe(live.id);
    });

    it('full lifecycle: spin → mark done → reject → mark done → confirm', async () => {
      await owner.suggestPunishment(houseId, { title: 'Dishes', description: '', weight: 1 });
      const spin = await bob.spin(houseId);
      expect(spin.userId).toBe(ids.bob);
      expect(spin.status).toBe('assigned');

      await expect(carol.markDone(spin.id)).rejects.toThrow(/own/);
      await expect(owner.reviewSpin(spin.id, true)).rejects.toThrow(/not waiting/);
      await bob.markDone(spin.id);
      await expect(bob.markDone(spin.id)).rejects.toThrow(/not open/);
      await expect(carol.reviewSpin(spin.id, true)).rejects.toThrow(/admins/);

      await owner.reviewSpin(spin.id, false, 'Still dirty');
      let s = (await bob.listSpins(houseId))[0];
      expect(s.status).toBe('assigned');
      expect(s.note).toBe('Still dirty');

      await bob.markDone(spin.id);
      await owner.reviewSpin(spin.id, true);
      s = (await bob.listSpins(houseId))[0];
      expect(s.status).toBe('confirmed');
      expect(s.confirmedBy).toBe(ids.owner);
    });
  });

  describe('rerolls', () => {
    it('one reroll per spin, own spins only, lands somewhere new', async () => {
      const a = await owner.suggestPunishment(houseId, { title: 'A', description: '', weight: 1 });
      await owner.suggestPunishment(houseId, { title: 'B', description: '', weight: 1 });
      const spin = await bob.spin(houseId);
      expect(spin.punishmentId).toBe(a.id); // rand() = 0 picks the first

      await expect(carol.reroll(spin.id)).rejects.toThrow(/own/);
      const rerolled = await bob.reroll(spin.id);
      expect(rerolled.rerolledFrom).toBe(a.id);
      expect(rerolled.punishmentId).not.toBe(a.id);
      await expect(bob.reroll(spin.id)).rejects.toThrow(/already used/);
    });

    it("can't reroll once marked done", async () => {
      await owner.suggestPunishment(houseId, { title: 'A', description: '', weight: 1 });
      const spin = await bob.spin(houseId);
      await bob.markDone(spin.id);
      await expect(bob.reroll(spin.id)).rejects.toThrow(/haven't done/);
    });

    it('with only one punishment on the wheel, a reroll lands on it again', async () => {
      const only = await owner.suggestPunishment(houseId, { title: 'Only', description: '', weight: 1 });
      const spin = await bob.spin(houseId);
      expect((await bob.reroll(spin.id)).punishmentId).toBe(only.id);
    });
  });

  describe('wanted posters', () => {
    const text = { name: 'Bob "Bins"', alias: 'the Outlaw', tagline: 'Dead or alive', crime: 'Left the bins out', footer: 'Report to Owner' };

    it("any member can edit anyone's poster; outsiders cannot; null resets", async () => {
      const bobPoster = async () => (await bob.listMembers(houseId)).find((m) => m.userId === ids.bob)?.poster;
      await carol.updatePoster(houseId, ids.bob, { ...text, name: '  Bob "Bins"  ' });
      expect(await bobPoster()).toEqual(text);
      await expect(outsider.updatePoster(houseId, ids.bob, text)).rejects.toThrow(/not a member/);
      await expect(carol.updatePoster(houseId, ids.bob, { ...text, crime: 'x'.repeat(201) })).rejects.toThrow(/at most 200/);
      await expect(carol.updatePoster(houseId, ids.outsider, text)).rejects.toThrow(/not an active member/);
      await bob.updatePoster(houseId, ids.bob, null);
      expect(await bobPoster()).toBeNull();
    });

    it('you can set your own photo, admins can set anyone, members cannot set others', async () => {
      const photo = 'data:image/jpeg;base64,AAAA';
      await bob.setMemberPhoto(houseId, ids.bob, photo);
      await expect(bob.setMemberPhoto(houseId, ids.carol, photo)).rejects.toThrow(/own photo/);
      await owner.setMemberPhoto(houseId, ids.carol, photo);
      const members = await bob.listMembers(houseId);
      expect(members.find((m) => m.userId === ids.bob)?.photoUrl).toBe(photo);
      expect(members.find((m) => m.userId === ids.carol)?.photoUrl).toBe(photo);
      await expect(bob.setMemberPhoto(houseId, ids.bob, 'https://evil.example/x.png')).rejects.toThrow(/not an image/);
      await bob.setMemberPhoto(houseId, ids.bob, null);
      expect((await bob.listMembers(houseId)).find((m) => m.userId === ids.bob)?.photoUrl).toBeNull();
    });
  });
});
