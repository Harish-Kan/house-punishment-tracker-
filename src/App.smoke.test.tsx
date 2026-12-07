// Renders real pages against seeded mock data to catch runtime errors in the UI.
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';
import { SessionProvider } from './features/auth/SessionContext';
import { api, resetMockData } from './data';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

async function render(path: string) {
  const el = document.createElement('div');
  document.body.innerHTML = '';
  document.body.appendChild(el);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await act(async () => {
    createRoot(el).render(
      <QueryClientProvider client={qc}>
        <MemoryRouter initialEntries={[path]}>
          <SessionProvider>
            <App />
          </SessionProvider>
        </MemoryRouter>
      </QueryClientProvider>,
    );
  });
  // let queries settle
  for (let i = 0; i < 5; i++) await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
  return el.textContent ?? '';
}

describe('app smoke test', () => {
  beforeEach(() => resetMockData());

  it('shows sign-in when logged out', async () => {
    expect(await render('/')).toContain('Sign in as');
  });

  it('owner can open every house page', async () => {
    await api.listProfiles(); // triggers seeding
    await api.signIn('demo-harish');
    const wheel = await render('/house/demo-house');
    expect(wheel).toContain('42 Maple St');
    expect(wheel).toContain('Spin the wheel');
    expect(wheel).toContain('Your Charges');

    const bounties = await render('/house/demo-house/bounties');
    expect(bounties).toContain('Now Posted');
    expect(bounties).not.toContain('Town Notices');
    expect(bounties).toContain('Amir "Bin Juice"'); // customised poster
    expect(bounties).toContain('the Recycling Renegade');
    expect(bounties).toContain('Take out the bins');
    expect(bounties).toContain('Awaiting proof'); // Elian
    // everyone gets a poster, even with a clean record
    for (const name of ['Harish', 'Harshil', 'Samyan', 'Elian', 'Arian', 'Henry']) expect(bounties).toContain(name);
    expect(bounties.match(/WANTED/g)).toHaveLength(9); // hero title + most-wanted poster + 7 cards
    expect(bounties).toContain('Clean record');

    expect(wheel).toContain('On the wheel (6)'); // punishments live on the wheel page now
    expect(await render('/house/demo-house/punishments')).toContain('Spin the wheel'); // old link redirects
    const shame = await render('/house/demo-house/shame');
    expect(shame).toContain('Hall of shame');
    expect(shame).toContain('House activity');
    expect(await render('/house/demo-house/members')).toContain('Members (7)');

    const admin = await render('/house/demo-house/admin');
    expect(admin).toContain('Waiting for confirmation');
    expect(admin).toContain('Coffee run');
  });

  it('pending user cannot open the house but sees the request on the join page', async () => {
    await api.listProfiles();
    await api.signUp('Newbie');
    await api.requestJoin('MAPLE4');
    expect(await render('/house/demo-house')).toContain("Can't open this house");
    expect(await render('/join/MAPLE4')).toContain('Request sent');
  });

  it('member gets bounced from admin page', async () => {
    await api.listProfiles();
    await api.signIn('demo-amir');
    const text = await render('/house/demo-house/admin');
    expect(text).not.toContain('Waiting for confirmation');
    expect(text).toContain('Your Charges');
  });
});

describe('bounty board order', () => {
  beforeEach(() => resetMockData());

  it('lists most punished first', async () => {
    await api.listProfiles();
    await api.signIn('demo-harish');
    const text = await render('/house/demo-house/bounties');
    const posted = text.slice(text.indexOf('Now Posted'));
    // seed: Amir 1 open, Elian 1 open (awaiting proof), Harshil 0 open but 1 paid, then the rest A–Z
    const order = ['Amir', 'Elian', 'Harshil', 'Arian', 'Harish', 'Henry', 'Samyan'].map((n) => posted.indexOf(n));
    expect(order.every((pos) => pos >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });
});
