import { PackageOpen } from 'lucide-react';

export function EmptyState({ title = 'No records found', description = 'Try adjusting your filters or create a new item.' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-white rounded-xl border border-dashed border-slate-300">
      <PackageOpen className="w-10 h-10 text-slate-400 mb-3" />
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <p className="text-xs text-slate-500 mt-1 max-w-sm">{description}</p>
    </div>
  );
}
