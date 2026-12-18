import { requireRole } from "@/lib/auth-guard";
import { appointmentScopeFilter } from "@/lib/appointments";
import { appointmentsByMonth, appointmentsByStatus, patientsByMonth } from "@/lib/analytics";
import BarChart from "@/components/dashboard/BarChart";

export const instant = false;

export default async function OperatorAnalyticsPage() {
  const session = await requireRole(["operator"]);
  const filter = (await appointmentScopeFilter(session.user)) || { doctorId: session.user.id };

  const [byMonth, byStatus, patients] = await Promise.all([
    appointmentsByMonth(filter, 6),
    appointmentsByStatus(filter),
    patientsByMonth(filter, 6),
  ]);

  const isDoctor = session.user.operatorType === "doctor";

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Analytics</h1>
        <p className="mt-1 text-sm text-slate-400">
          {isDoctor ? "Your appointment activity" : "Clinic appointment activity"} from real booking data.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-[#102A56]">Appointments by Month</h2>
          <p className="text-sm text-slate-400">Last 6 months</p>
          <BarChart data={byMonth} emptyMessage="No appointments in the last 6 months" />
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-[#102A56]">Status Distribution</h2>
          <p className="text-sm text-slate-400">All appointments</p>
          <BarChart data={byStatus} emptyMessage="No appointments yet" />
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="font-bold text-[#102A56]">Unique Patients by Month</h2>
          <p className="text-sm text-slate-400">Last 6 months</p>
          <BarChart data={patients} emptyMessage="No patient activity in the last 6 months" />
        </section>
      </div>
    </div>
  );
}
