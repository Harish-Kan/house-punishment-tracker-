# House Punishment Tracker 🎡

Housemates join a house, spin a wheel of punishments, and track who got what and whether they did it.

**Current state:** the app has every feature, but runs on **local mock data** (browser localStorage). Supabase isn't connected yet. See [Connecting Supabase](#connecting-supabase) below.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (permissions, wheel maths, weighted random)
npm run build      # typecheck + production build
```

**Demo data:** the app starts with a house called "42 Maple St" and seven housemates:
- Harish is the owner.
- Harshil, Samyan, Elian, Amir, Arian and Henry are members.

There are no passwords. You pick who to sign in as. **Each browser tab can be a different user**, so open two tabs to try the flows between housemates. Changes show up in the other tab straight away. "Reset demo data" on the sign-in page restores the starting data.

## How it works

| Feature | Rules |
|---|---|
| **Houses** | Anyone can create a house and becomes its **owner**. Every house has a 6-character invite code and link (`/join/CODE`). |
| **Joining** | Opening an invite creates a *pending* request. An admin approves or declines it. Pending users can't see anything in the house. |
| **Roles** | **Owner** (one per house): everything an admin can do, plus promoting and demoting admins. **Admin**: approves joins, suggestions and completions, removes members, and makes new invite codes. **Member**: spins, suggests and completes punishments. |
| **Punishments** | A member's suggestion waits for an admin to approve it. A punishment an admin adds goes straight onto the wheel. Admins can archive or restore punishments, and history is kept. Each punishment has a weight from 1 to 5, and its slice size is proportional to it. |
| **Spinning** | Any member can spin at any time. The **data layer picks the result** with a weighted random pick, and the wheel animates to land on it. That way the browser can't fake a result. |
| **Rerolls** | Every spin gets **one** reroll, used straight from the result pop-up or later from *Your Charges*, as long as it isn't marked done. A reroll lands on a different punishment when the wheel has more than one. The history shows what it was rerolled from. |
| **Completing** | Status goes `To do` → *I did it* → `Awaiting confirmation` → an admin confirms it (`Done`) or sends it back with a note (`To do`). |
| **Bounty board** | Every housemate has a wanted poster listing their open punishments (or a "Clean record" stamp). **Any member** can edit anyone's poster text (name, alias, tagline, crime, footer); the sentences always come from the wheel. A person can set **their own** poster photo, and **admins** can set anyone's. |
| **Tracking** | The activity feed shows who got what. The leaderboard ("Hall of shame") shows total, open and done per person. |

## Where things live

```
src/
├─ types/models.ts          Domain types (Profile, House, HouseMember, Punishment, Spin)
├─ data/                    ← ONLY place that touches storage
│  ├─ api.ts                The DataApi interface — every operation the app can do
│  ├─ mockApi.ts            localStorage implementation + all permission checks
│  ├─ mockApi.test.ts       Permission & lifecycle tests
│  ├─ seed.ts               Demo data
│  ├─ supabaseApi.ts        Stub to fill in later
│  └─ index.ts              Picks which implementation the app uses
├─ lib/
│  ├─ permissions.ts        Pure role rules (used by UI + mockApi)
│  ├─ random.ts             weightedPick
│  ├─ inviteCode.ts         Code generation / links
│  ├─ queries.ts            TanStack Query keys + mutation helper
│  └─ format.ts             timeAgo
├─ components/
│  ├─ AppLayout.tsx         Top bar
│  └─ ui/                   Button, Card, Badge, Modal, Tabs, Input, …
└─ features/
   ├─ auth/                 Session, sign-in page (mock), route guard
   ├─ houses/               Your houses, create, join-by-invite page
   ├─ members/              Member list, role controls, join requests, invite panel
   ├─ punishments/          Wheel contents, suggest form, admin review
   ├─ wheel/                SVG wheel, spin flow, result modal, wheel maths (+ tests)
   ├─ bounty/               Wanted posters (look in poster.css), poster text editor, bounty board page
   ├─ tracking/             Activity feed, my punishments, confirmations, leaderboard
   └─ house/                House layout + tab bar
      └─ pages/             One file per page: Wheel, Bounty board, Punishments, Hall of shame, Members, Admin
supabase/migrations/0001_init.sql   Database schema + security rules + server functions (not applied yet)
vercel.json                          Sends every URL to the app, so invite links work on Vercel
```

UI components never call storage directly. They call hooks such as `usePunishments`, and those call `api`. So moving to Supabase only touches `src/data/` and the sign-in page.

## Connecting Supabase

1. Create a Supabase project. Run `npm i @supabase/supabase-js` and `npm i -D supabase`.
2. Apply the schema: `npx supabase link --project-ref <ref>`, then `npx supabase db push`. Read `supabase/migrations/0001_init.sql` first: it holds all the tables, the row-level security (RLS) policies and the server functions (RPCs).
3. Add a `.env` file with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Add the same two values in Vercel → Project → Settings → Environment Variables.
4. Generate types with `npx supabase gen types typescript --linked > src/types/database.ts`.
5. Implement `src/data/supabaseApi.ts`. The comment at the top maps each method to its RPC or table. Convert snake_case columns to the camelCase types.
6. In `src/data/index.ts`, switch the export to `supabaseApi`.
7. Replace `features/auth/LoginPage.tsx` with Supabase Auth (magic link or Google). Base `SessionContext` on `supabase.auth.onAuthStateChange`.
8. Replace the localStorage `storage` listener in `main.tsx` with a Supabase Realtime subscription that calls `queryClient.invalidateQueries()`.
9. In Supabase → Auth → URL Configuration, add your Vercel URL (and `http://localhost:5173`) as redirect URLs.

## Deploying to Vercel

Import the repo in Vercel. It detects Vite automatically: the build command is `npm run build` and the output folder is `dist`. `vercel.json` already handles the rewrites that invite links need.
