const styles = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  confirmed: "bg-blue-50 text-blue-700 ring-blue-200",
  finished: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelled: "bg-red-50 text-red-600 ring-red-200",
  rejected: "bg-red-50 text-red-600 ring-red-200",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  inactive: "bg-slate-100 text-slate-500 ring-slate-200",
  disabled: "bg-red-50 text-red-600 ring-red-200",
  suspended: "bg-red-50 text-red-600 ring-red-200",
};

export default function StatusBadge({ status }) {
  const key = String(status || "").toLowerCase();
  const label = key ? key.charAt(0).toUpperCase() + key.slice(1) : "Unknown";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[key] || "bg-slate-100 text-slate-600 ring-slate-200"}`}
    >
      {label}
    </span>
  );
}
