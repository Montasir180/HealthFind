import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import { appointmentsByMonth, appointmentsByStatus, patientsByMonth } from "@/lib/analytics";
import BarChart from "@/components/dashboard/BarChart";

export const instant = false;

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

async function usersByMonth(months = 6) {
  const db = await getDatabase();
  const start = new Date();
  start.setMonth(start.getMonth() - (months - 1));
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  const rows = await db
    .collection("user")
    .aggregate([
      { $match: { createdAt: { $gte: start } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, value: { $sum: 1 } } },
    ])
    .toArray();
  const byKey = new Map(rows.map((r) => [r._id, r.value]));

  const result = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    result.push({
      label: d.toLocaleDateString("en-US", { month: "short" }),
      value: byKey.get(monthKey(d)) || 0,
    });
  }
  return result;
}

export default async function AdminAnalyticsPage() {
  await requireRole(["admin"]);

  const [userGrowth, apptByMonth, apptByStatus, patientGrowth] = await Promise.all([
    usersByMonth(6),
    appointmentsByMonth({}, 6),
    appointmentsByStatus({}),
    patientsByMonth({}, 6),
  ]);

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Platform Analytics</h1>
        <p className="mt-1 text-sm text-slate-400">Growth and activity from real platform data.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-[#102A56]">User Growth</h2>
          <p className="text-sm text-slate-400">New registrations, last 6 months</p>
          <BarChart data={userGrowth} emptyMessage="No registrations in the last 6 months" />
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-[#102A56]">Appointment Growth</h2>
          <p className="text-sm text-slate-400">Last 6 months</p>
          <BarChart data={apptByMonth} emptyMessage="No appointments in the last 6 months" />
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-[#102A56]">Appointment Statuses</h2>
          <p className="text-sm text-slate-400">All appointments</p>
          <BarChart data={apptByStatus} emptyMessage="No appointments yet" />
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-[#102A56]">Patient Activity</h2>
          <p className="text-sm text-slate-400">Unique patients per month, last 6 months</p>
          <BarChart data={patientGrowth} emptyMessage="No patient activity in the last 6 months" />
        </section>
      </div>

      <p className="rounded-2xl border border-slate-100 bg-white p-5 text-sm text-slate-500 shadow-sm">
        Revenue analytics will be added after payment integration (SSLCommerz) launches. No revenue figures are
        shown because no payment records exist yet.
      </p>
    </div>
  );
}
