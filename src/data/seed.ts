// Demo data so the app isn't empty on first load.
// Clear it any time with the "Reset demo data" button on the sign-in page.

import type { MockDb } from './mockApi';
import type { HouseMember, Profile, Punishment, Spin } from '../types/models';

export const HOUSEMATES = ['Harish', 'Harshil', 'Samyan', 'Elian', 'Amir', 'Arian', 'Henry'] as const;

export const demoUserId = (name: string) => `demo-${name.toLowerCase()}`;

export function buildSeed(): MockDb {
  const t = (minutesAgo: number) => new Date(Date.now() - minutesAgo * 60_000).toISOString();
  const houseId = 'demo-house';
  const id = demoUserId;
  const owner = id('Harish');

  const profiles: Profile[] = HOUSEMATES.map((name, i) => ({
    id: id(name),
    displayName: name,
    createdAt: t(10_000 - i * 100),
  }));

  // Harish created the house, so he's the owner; everyone else starts as a member.
  const members: HouseMember[] = HOUSEMATES.map((name, i) => ({
    houseId,
    userId: id(name),
    role: name === 'Harish' ? 'owner' : 'member',
    status: 'active',
    joinedAt: t(10_000 - i * 100),
    photoUrl: null,
    poster: null,
  }));

  // Example of a customised poster.
  members.find((m) => m.userId === id('Amir'))!.poster = {
    name: 'Amir "Bin Juice"',
    alias: 'the Recycling Renegade',
    tagline: 'Dead or alive',
    crime: 'Left the bins out for nine days and let the foxes run the street.',
    footer: 'Notify Harish if sighted near the kitchen',
  };

  const punishment = (
    pid: string,
    title: string,
    description: string,
    opts: { status?: Punishment['status']; createdBy?: string; weight?: number } = {},
  ): Punishment => {
    const status = opts.status ?? 'active';
    return {
      id: pid,
      houseId,
      title,
      description,
      weight: opts.weight ?? 1,
      status,
      createdBy: opts.createdBy ?? owner,
      approvedBy: status === 'active' ? owner : null,
      createdAt: t(5_000),
    };
  };

  const spin = (sid: string, user: string, punishmentId: string, status: Spin['status'], spunMinsAgo: number): Spin => ({
    id: sid,
    houseId,
    userId: id(user),
    punishmentId,
    status,
    spunAt: t(spunMinsAgo),
    doneAt: status === 'assigned' ? null : t(spunMinsAgo - 30),
    confirmedBy: status === 'confirmed' ? owner : null,
    confirmedAt: status === 'confirmed' ? t(spunMinsAgo - 40) : null,
    note: null,
    rerolledFrom: null,
  });

  return {
    profiles,
    houses: [{ id: houseId, name: '42 Maple St', inviteCode: 'MAPLE4', createdBy: owner, createdAt: t(10_000) }],
    members,
    punishments: [
      punishment('p-dishes', 'Do all the dishes', 'Every dish in the sink, dried and put away.', { weight: 3 }),
      punishment('p-bins', 'Take out the bins', 'All bins, including recycling, for a week.', { weight: 2 }),
      punishment('p-bathroom', 'Clean the bathroom', 'Toilet, shower and mirror. Spotless.'),
      punishment('p-coffee', 'Coffee run', 'Buy everyone a coffee of their choice.'),
      punishment('p-vacuum', 'Vacuum the house', 'Every room, including under the sofa.'),
      punishment('p-cook', 'Cook dinner for the house', 'A real meal, not instant noodles.'),
      punishment('p-song', 'Sing in the group chat', 'Send a voice note singing a song chosen by the house.', {
        status: 'suggested',
        createdBy: id('Samyan'),
      }),
    ],
    spins: [
      spin('s-1', 'Harshil', 'p-dishes', 'confirmed', 2_000),
      spin('s-2', 'Elian', 'p-coffee', 'done_pending', 300),
      spin('s-3', 'Amir', 'p-bins', 'assigned', 45),
    ],
  };
}
