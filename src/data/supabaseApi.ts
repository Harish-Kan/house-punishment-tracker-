// Placeholder for the real backend. Fill this in once the Supabase project exists.
// See README.md → "Connecting Supabase" for the step-by-step checklist.
//
// Rough mapping (functions defined in supabase/migrations/0001_init.sql):
//   auth            → supabase.auth (signInWithOtp / signInWithOAuth / signOut / getUser)
//   createHouse     → rpc('create_house', { p_name })
//   requestJoin     → rpc('request_join', { p_code })
//   previewInvite   → rpc('preview_invite', { p_code })
//   regenerate code → rpc('regenerate_invite_code', { p_house_id })
//   reviewJoin      → rpc('review_join', { p_house_id, p_user_id, p_approve })
//   setRole         → rpc('set_role', { p_house_id, p_user_id, p_role })
//   spin            → rpc('spin_wheel', { p_house_id })
//   reroll          → rpc('reroll_spin', { p_spin_id })
//   markDone        → rpc('mark_done', { p_spin_id })
//   reviewSpin      → rpc('review_spin', { p_spin_id, p_approve, p_note })
//   updatePoster    → rpc('update_poster', { p_house_id, p_user_id, p_poster })
//   setMemberPhoto  → upload to Storage bucket 'poster-photos', then
//                     rpc('set_member_photo', { p_house_id, p_user_id, p_photo_url })
//   list* / punishments CRUD → plain table queries, protected by RLS
// Remember to map snake_case columns to the camelCase types in src/types/models.ts.

import type { DataApi } from './api';

const notYet = (method: string) => () =>
  Promise.reject(new Error(`supabaseApi.${method} is not implemented yet. Using mockApi for now.`));

export const supabaseApi: DataApi = {
  listProfiles: notYet('listProfiles'),
  signIn: notYet('signIn'),
  signUp: notYet('signUp'),
  getCurrentUser: notYet('getCurrentUser'),
  signOut: notYet('signOut'),
  listMyHouses: notYet('listMyHouses'),
  createHouse: notYet('createHouse'),
  getHouse: notYet('getHouse'),
  regenerateInviteCode: notYet('regenerateInviteCode'),
  previewInvite: notYet('previewInvite'),
  requestJoin: notYet('requestJoin'),
  listMembers: notYet('listMembers'),
  reviewJoin: notYet('reviewJoin'),
  setRole: notYet('setRole'),
  removeMember: notYet('removeMember'),
  leaveHouse: notYet('leaveHouse'),
  setMemberPhoto: notYet('setMemberPhoto'),
  listPunishments: notYet('listPunishments'),
  suggestPunishment: notYet('suggestPunishment'),
  reviewPunishment: notYet('reviewPunishment'),
  archivePunishment: notYet('archivePunishment'),
  restorePunishment: notYet('restorePunishment'),
  spin: notYet('spin'),
  listSpins: notYet('listSpins'),
  reroll: notYet('reroll'),
  markDone: notYet('markDone'),
  reviewSpin: notYet('reviewSpin'),
  updatePoster: notYet('updatePoster'),
};
