import { Card, EmptyState } from '../../components/ui';
import { useMembers } from '../members/useMembers';
import { buildLeaderboard } from './leaderboardStats';
import { useSpins } from './useSpins';

export function Leaderboard({ houseId }: { houseId: string }) {
  const members = useMembers(houseId);
  const spins = useSpins(houseId);
  const rows = buildLeaderboard(members.data ?? [], spins.data ?? []);

  return (
    <Card title="Hall of shame">
      {!rows.length ? (
        <EmptyState>No members yet.</EmptyState>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase text-slate-400">
              <th className="py-1">#</th>
              <th>Name</th>
              <th className="text-right">Total</th>
              <th className="text-right">Open</th>
              <th className="text-right">Done</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r, i) => (
              <tr key={r.userId}>
                <td className="py-2 text-slate-400">{i === 0 && r.total > 0 ? '🏆' : i + 1}</td>
                <td className="font-medium">{r.name}</td>
                <td className="text-right font-mono">{r.total}</td>
                <td className="text-right font-mono text-rose-600">{r.open}</td>
                <td className="text-right font-mono text-emerald-600">{r.confirmed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Card>
  );
}
