// The bounty board, styled as a sun-faded sheriff's notice:
//   hero     — big WANTED + the house's most wanted poster
//   posted   — a wanted poster for EVERY housemate (click to open)
//   footer   — the house's "sheriff's office"

import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { HouseMember, MemberWithProfile, Spin } from '../../types/models';
import { SheriffFooter } from '../house/SheriffFooter';
import { useMembers } from '../members/useMembers';
import { useHouseLookup, useSpins } from '../tracking/useSpins';
import { EditPosterModal } from './EditPosterModal';
import { PosterCard } from './PosterCard';
import { PosterDetailModal } from './PosterDetailModal';
import { defaultPoster, resolvePoster } from './posterDefaults';
import { WantedPoster } from './WantedPoster';

interface Row {
  member: MemberWithProfile;
  open: Spin[];
  /** All-time punishments, including paid-off ones. */
  total: number;
}

interface Props {
  houseId: string;
  houseName: string;
  houseCreatedAt: string;
  me: HouseMember;
}

export function BountyBoard({ houseId, houseName, houseCreatedAt, me }: Props) {
  const members = useMembers(houseId);
  const spins = useSpins(houseId);
  const { punishmentOf } = useHouseLookup(houseId);
  const [openUserId, setOpenUserId] = useState<string | null>(null);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);

  const all = spins.data ?? [];

  // Most wanted first: most open punishments, then most punishments of all time, then alphabetical.
  const rows: Row[] = (members.data ?? [])
    .filter((m) => m.status === 'active')
    .map((member) => {
      const theirs = all.filter((s) => s.userId === member.userId);
      return { member, open: theirs.filter((s) => s.status !== 'confirmed'), total: theirs.length };
    })
    .sort(
      (a, b) =>
        b.open.length - a.open.length ||
        b.total - a.total ||
        a.member.profile.displayName.localeCompare(b.member.profile.displayName),
    );
  const mostWanted = rows.find((r) => r.open.length > 0);

  const sentenceOf = (s: Spin) => punishmentOf(s.punishmentId)?.title ?? 'A forgotten punishment';
  const textFor = (r: Row) =>
    resolvePoster(r.member.poster ?? null, defaultPoster(r.member.userId, r.member.profile.displayName, houseName, r.open.length));
  const stampFor = (r: Row) => {
    if (r.open.length === 0) return { label: 'Clean record', tone: 'green' as const };
    if (r.open.every((s) => s.status === 'done_pending')) return { label: 'Awaiting proof' };
    return undefined;
  };

  const opened = rows.find((r) => r.member.userId === openUserId);
  const editing = rows.find((r) => r.member.userId === editingUserId);

  return (
    <div className="sf-page">
      {/* ---------- hero ---------- */}
      <section className="sf-section sf-pad grid items-center gap-10 py-14 md:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="sf-kicker">By order of the house of {houseName}</p>
          <h2 className="sf-hero-title mt-3 text-[64px] sm:text-[96px] lg:text-[120px]">WANTED</h2>
          <p className="sf-spaced mt-3">Dead or alive</p>
          <p className="mt-6 max-w-md text-lg leading-snug">
            The persons named on this board are sought for crimes against the good people of {houseName}. Should you lay
            eyes on any of them, do not approach. Send word to an admin at once.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#now-posted" className="sf-btn solid">
              See the wanted list
            </a>
            <Link to={`/house/${houseId}`} className="sf-btn outline">
              Spin the wheel
            </Link>
          </div>
        </div>

        <div className="flex justify-center md:justify-end">
          {mostWanted ? (
            <button
              type="button"
              className="rotate-3 transition-transform hover:rotate-1"
              onClick={() => setOpenUserId(mostWanted.member.userId)}
              aria-label="Open the most wanted poster"
            >
              <WantedPoster
                text={textFor(mostWanted)}
                sentences={mostWanted.open.map(sentenceOf)}
                photoUrl={mostWanted.member.photoUrl}
                stamp={stampFor(mostWanted)}
              />
            </button>
          ) : (
            <div className="notice max-w-xs rotate-2 text-center">
              <span className="tape" />
              <p className="notice-title">All quiet</p>
              <p className="mt-2">Nobody in {houseName} owes a thing. Spin the wheel to change that.</p>
            </div>
          )}
        </div>
      </section>

      {/* ---------- now posted ---------- */}
      <section id="now-posted" className="sf-section sf-pad shade scroll-mt-4 py-14">
        <h3 className="sf-heading text-4xl sm:text-5xl">Now Posted</h3>
        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {rows.map((r, i) => (
            <PosterCard
              key={r.member.userId}
              tilt={i}
              text={textFor(r)}
              sentences={r.open.map(sentenceOf)}
              photoUrl={r.member.photoUrl}
              stamp={stampFor(r)}
              onOpen={() => setOpenUserId(r.member.userId)}
            />
          ))}
        </div>
      </section>

      <SheriffFooter houseName={houseName} houseCreatedAt={houseCreatedAt} />

      {opened && !editing && (
        <PosterDetailModal
          member={opened.member}
          me={me}
          text={textFor(opened)}
          open={opened.open}
          sentenceOf={sentenceOf}
          stamp={stampFor(opened)}
          onEdit={() => setEditingUserId(opened.member.userId)}
          onClose={() => setOpenUserId(null)}
        />
      )}

      {editing && (
        <EditPosterModal
          houseId={houseId}
          userId={editing.member.userId}
          current={editing.member.poster ?? null}
          defaults={defaultPoster(editing.member.userId, editing.member.profile.displayName, houseName, editing.open.length)}
          sentences={editing.open.map(sentenceOf)}
          photoUrl={editing.member.photoUrl ?? null}
          onClose={() => setEditingUserId(null)}
        />
      )}
    </div>
  );
}
