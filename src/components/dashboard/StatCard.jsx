import {
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color = "blue",
  trend,
  positive = true,
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    orange: "bg-orange-50 text-orange-600",
    purple: "bg-violet-50 text-violet-600",
  };

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">

      <div className="flex items-center justify-between">

        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-3 text-3xl font-bold text-[#102A56]">
            {value}
          </h3>
        </div>

        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${colors[color]}`}>
          <Icon size={23} />
        </div>

      </div>

      <div className="mt-5 flex items-center justify-between">

        <p className="text-xs text-slate-400">
          {description}
        </p>

        {trend && (
          <span
            className={`flex items-center gap-1 text-xs font-bold ${
              positive ? "text-emerald-600" : "text-red-500"
            }`}
          >
            {positive ? (
              <ArrowUpRight size={15} />
            ) : (
              <ArrowDownRight size={15} />
            )}

            {trend}
          </span>
        )}

      </div>

    </div>
  );
}