export function StatCard({ title, value, icon: Icon, subtitle, accent = 'navy' }) {
  const accents = {
    navy: 'bg-slate-900 text-white',
    ocean: 'bg-sky-600 text-white',
    orange: 'bg-orange-500 text-white',
    emerald: 'bg-emerald-600 text-white',
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-lg ${accents[accent] || accents.navy}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}
