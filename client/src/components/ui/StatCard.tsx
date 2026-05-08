interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  accent?: boolean;
  icon?: React.ReactNode;
}

export function StatCard({ label, value, sub, accent, icon }: StatCardProps) {
  return (
    <div
      className={`rounded-2xl p-5 border shadow-sm transition-all hover:shadow-md hover:scale-[1.02] ${accent
          ? 'bg-indigo-600 border-indigo-500 text-white shadow-indigo-200'
          : 'bg-white border-slate-200 text-slate-800'
        }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex flex-col">
          <p className={`text-xs font-bold uppercase tracking-widest mb-1.5 ${accent ? 'text-indigo-200' : 'text-slate-500'}`}>
            {label}
          </p>
          <p className={`text-3xl font-black tracking-tight ${accent ? 'text-white' : 'text-slate-900'}`}>
            {value}
          </p>
          {sub && (
            <p className={`text-xs font-semibold mt-2 ${accent ? 'text-indigo-200' : 'text-slate-400'}`}>
              {sub}
            </p>
          )}
        </div>
        {icon && (
          <div className={`p-3 rounded-xl ${accent ? 'bg-white/10 text-white' : 'bg-slate-50 text-slate-400 border border-slate-100'}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
