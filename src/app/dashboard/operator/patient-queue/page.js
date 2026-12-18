import { redirect } from "next/navigation";
import { Users } from "lucide-react";

import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import { enrichAppointments, serializeAppointment, todayKey } from "@/lib/appointments";
import EmptyState from "@/components/dashboard/EmptyState";
import StatusBadge from "@/components/dashboard/StatusBadge";
import AppointmentActions from "@/components/dashboard/AppointmentActions";

export const instant = false;

export default async function PatientQueuePage() {
  const session = await requireRole(["operator"]);
  if (session.user.operatorType !== "doctor") {
    redirect("/dashboard/operator/patients");
  }

  const db = await getDatabase();
  const today = todayKey();

  const queue = await db
    .collection("appointments")
    .find({
      doctorId: session.user.id,
      appointmentDateKey: today,
      status: { $in: ["pending", "confirmed"] },
    })
    .sort({ "slot.startTime": 1, createdAt: 1 })
    .toArray();

  const enriched = (await enrichAppointments(queue)).map(serializeAppointment);
  const confirmed = enriched.filter((a) => a.status === "confirmed");

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Patient Queue</h1>
        <p className="mt-1 text-sm text-slate-400">
          Today&apos;s appointments ({today}) in time order. {confirmed.length} confirmed.
        </p>
      </div>

      {enriched.length === 0 ? (
        <EmptyState icon={Users} title="No appointments today" description="Confirmed and pending appointments for today will appear here in order." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3 font-semibold">#</th>
                <th className="px-5 py-3 font-semibold">Patient</th>
                <th className="px-5 py-3 font-semibold">Time</th>
                <th className="px-5 py-3 font-semibold">Reason</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Progress</th>
              </tr>
            </thead>
            <tbody>
              {enriched.map((appointment, index) => (
                <tr key={appointment._id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="px-5 py-4 font-bold text-[#123EAD]">{index + 1}</td>
                  <td className="px-5 py-4 font-medium text-slate-800">{appointment.patientName}</td>
                  <td className="px-5 py-4 text-slate-600">{appointment.slot?.startTime || "—"}</td>
                  <td className="max-w-[240px] truncate px-5 py-4 text-slate-500" title={appointment.reason || ""}>
                    {appointment.reason || "—"}
                  </td>
                  <td className="px-5 py-4"><StatusBadge status={appointment.status} /></td>
                  <td className="px-5 py-4">
                    <AppointmentActions appointment={appointment} actor="doctor" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
