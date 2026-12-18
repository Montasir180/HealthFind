/**
 * Minimal responsive bar chart rendered from real aggregated data.
 * data: [{ label, value }]
 */
export default function BarChart({ data = [], emptyMessage = "No data yet" }) {
  const max = Math.max(0, ...data.map((d) => Number(d.value) || 0));

  if (!data.length || max === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="flex h-48 items-end gap-2 overflow-x-auto pt-4" role="img" aria-label="Bar chart">
      {data.map((item) => {
        const value = Number(item.value) || 0;
        const height = Math.max(6, Math.round((value / max) * 100));
        return (
          <div key={item.label} className="flex min-w-10 flex-1 flex-col items-center gap-2">
            <span className="text-xs font-bold text-[#102A56]">{value}</span>
            <div className="flex h-32 w-full items-end">
              <div
                className="w-full rounded-t-lg bg-[#123EAD] transition-all hover:bg-[#38BDF8]"
                style={{ height: `${height}%` }}
                title={`${item.label}: ${value}`}
              />
            </div>
            <span className="max-w-full truncate text-[11px] text-slate-400" title={item.label}>
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
