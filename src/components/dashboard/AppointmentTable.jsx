import StatusBadge from "@/components/dashboard/StatusBadge";
import AppointmentActions from "@/components/dashboard/AppointmentActions";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/**
 * appointments: enriched + serialized (see listAppointments).
 * actor: "patient" | "doctor" | null (read-only)
 */
export default function AppointmentTable({ appointments, actor = null, showPatient = false, showDoctor = true }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
            <th className="px-5 py-3 font-semibold">Date</th>
            {showDoctor && <th className="px-5 py-3 font-semibold">Doctor</th>}
            {showPatient && <th className="px-5 py-3 font-semibold">Patient</th>}
            <th className="px-5 py-3 font-semibold">Time</th>
            <th className="px-5 py-3 font-semibold">Fee</th>
            <th className="px-5 py-3 font-semibold">Appointment Status</th>
            <th className="px-5 py-3 font-semibold">Payment</th>
            {actor && <th className="px-5 py-3 font-semibold">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {appointments.map((appointment) => (
            <tr key={appointment._id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
              <td className="px-5 py-4 font-medium text-slate-800">
                {formatDate(appointment.appointmentDate)}
                {appointment.reason && (
                  <span className="block max-w-[220px] truncate text-xs font-normal text-slate-400" title={appointment.reason}>
                    {appointment.reason}
                  </span>
                )}
              </td>
              {showDoctor && (
                <td className="px-5 py-4 text-slate-600">
                  {appointment.doctorName}
                  {appointment.doctorSpecialization && (
                    <span className="block text-xs text-slate-400">{appointment.doctorSpecialization}</span>
                  )}
                </td>
              )}
              {showPatient && <td className="px-5 py-4 text-slate-600">{appointment.patientName}</td>}
              <td className="px-5 py-4 text-slate-600">{appointment.slot?.startTime || "—"}</td>
              <td className="px-5 py-4 text-slate-600">
                {appointment.consultationFee ? `৳${appointment.consultationFee}` : "—"}
              </td>
              <td className="px-5 py-4">
                <StatusBadge status={appointment.appointmentStatus || appointment.status} />
              </td>
              <td className="px-5 py-4">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
                    appointment.paymentStatus === "paid"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {appointment.paymentStatus === "paid" ? "PAID" : "UNPAID"}
                </span>
              </td>
              {actor && (
                <td className="px-5 py-4">
                  <AppointmentActions appointment={appointment} actor={actor} />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
