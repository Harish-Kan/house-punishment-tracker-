// The one place that decides which backend the app talks to.
// When Supabase is ready: implement supabaseApi.ts, then swap the export below.

import { createMockApi, DB_KEY } from './mockApi';
// import { supabaseApi } from './supabaseApi';

export const api = createMockApi();
// export const api = supabaseApi;

/** Mock only: wipe local data and re-seed the demo house on next load. */
export function resetMockData() {
  localStorage.removeItem(DB_KEY);
  sessionStorage.clear();
}

export { DB_KEY };
export type { DataApi } from './api';
