export interface TabDef<K extends string> {
  key: K;
  label: string;
  count?: number;
}

export function Tabs<K extends string>({ tabs, active, onChange }: { tabs: TabDef<K>[]; active: K; onChange: (k: K) => void }) {
  return (
    <div className="mb-6 flex gap-6 overflow-x-auto border-b border-slate-500/40">
      {tabs.map((t) => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className={`-mb-px whitespace-nowrap border-b-2 pb-1.5 text-base tracking-[0.08em] ${
            active === t.key ? 'border-indigo-600 text-slate-900' : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          {t.label}
          {!!t.count && <span className="ml-1 text-rose-600">({t.count})</span>}
        </button>
      ))}
    </div>
  );
}
