import { Users } from "lucide-react";

import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import { appointmentScopeFilter } from "@/lib/appointments";
import EmptyState from "@/components/dashboard/EmptyState";

export const instant = false;

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default async function OperatorPatientsPage() {
  const session = await requireRole(["operator"]);
  const isDoctor = session.user.operatorType === "doctor";
  const db = await getDatabase();

  const scope = await appointmentScopeFilter(session.user);
  const rows = await db
    .collection("appointments")
    .aggregate([
      { $match: scope },
      {
        $group: {
          _id: "$patientId",
          appointments: { $sum: 1 },
          completed: {
            $sum: {
              $cond: [{ $in: ["$status", ["finished", "completed"]] }, 1, 0],
            },
          },
          lastVisit: { $max: "$appointmentDate" },
        },
      },
      { $sort: { lastVisit: -1 } },
      { $limit: 100 },
    ])
    .toArray();

  const patientIds = rows.map((r) => String(r._id));
  const users = patientIds.length
    ? await db
        .collection("user")
        .find({ _id: { $in: [...patientIds, ...rows.map((r) => r._id)] } }, { projection: { _id: 1, name: 1, email: 1 } })
        .toArray()
    : [];
  const nameById = new Map(users.map((u) => [String(u._id), u]));

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">{isDoctor ? "Patients" : "Clinic Patients"}</h1>
        <p className="mt-1 text-sm text-slate-400">
          {isDoctor
            ? "Patients from your appointments."
            : "Patients from appointments of doctors associated with your clinic."}
        </p>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={Users} title="No patients yet" description="Patients will appear here after their first appointment." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3 font-semibold">Patient</th>
                <th className="px-5 py-3 font-semibold">Appointments</th>
                <th className="px-5 py-3 font-semibold">Finished</th>
                <th className="px-5 py-3 font-semibold">Last Visit</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const user = nameById.get(String(row._id));
                return (
                  <tr key={String(row._id)} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                    <td className="px-5 py-4">
                      <span className="font-medium text-slate-800">{user?.name || "Patient"}</span>
                      {user?.email && <span className="block text-xs text-slate-400">{user.email}</span>}
                    </td>
                    <td className="px-5 py-4 text-slate-600">{row.appointments}</td>
                    <td className="px-5 py-4 text-slate-600">{row.completed}</td>
                    <td className="px-5 py-4 text-slate-600">{formatDate(row.lastVisit)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
