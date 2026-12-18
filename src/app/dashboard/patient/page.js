import {
  CalendarDays,
  Clock,
  HeartPulse,
  XCircle,
  ArrowRight,
  Stethoscope,
} from "lucide-react";

import Link from "next/link";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import EmptyState from "@/components/dashboard/EmptyState";
import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import { enrichAppointments, serializeAppointment, todayKey } from "@/lib/appointments";

// Session-dependent page: cannot be prerendered into the static shell.
export const instant = false;

export default async function PatientDashboard() {
  const session = await requireRole(["patient"]);
  const db = await getDatabase();
  const appointments = db.collection("appointments");
  const filter = { patientId: session.user.id };
  const today = todayKey();

  const [total, upcoming, completed, cancelled, nextAppointment, recent] = await Promise.all([
    appointments.countDocuments(filter),
    appointments.countDocuments({
      ...filter,
      status: { $in: ["pending", "confirmed"] },
      appointmentDateKey: { $gte: today },
    }),
    appointments.countDocuments({ ...filter, status: { $in: ["finished", "completed"] } }),
    appointments.countDocuments({ ...filter, status: "cancelled" }),
    appointments.find({
      ...filter,
      status: { $in: ["pending", "confirmed"] },
      appointmentDateKey: { $gte: today },
    }).sort({ appointmentDateKey: 1, "slot.startTime": 1 }).limit(1).toArray(),
    appointments.find(filter).sort({ appointmentDate: -1, createdAt: -1 }).limit(5).toArray(),
  ]);

  const [nextEnriched, recentEnriched] = await Promise.all([
    enrichAppointments(nextAppointment),
    enrichAppointments(recent),
  ]);
  const next = nextEnriched.map(serializeAppointment)[0];
  const recentList = recentEnriched.map(serializeAppointment);

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 py-6 space-y-8">
      <section className="rounded-3xl bg-gradient-to-r from-[#102A56] to-[#123EAD] p-7 sm:p-10 text-white">
        <p className="text-sm font-medium text-blue-200">Patient Dashboard</p>
        <h1 className="mt-3 text-3xl sm:text-4xl font-bold">Hello, {session.user.name}!</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100">
          Manage your appointments, discover healthcare professionals and keep track of your health journey.
        </p>
        <Link
          href="/doctors"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#123EAD] hover:bg-blue-50"
        >
          Find a Doctor
          <ArrowRight size={17} />
        </Link>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard title="Total Appointments" value={String(total)} description="All your appointments" icon={CalendarDays} color="blue" />
        <StatCard title="Upcoming" value={String(upcoming)} description="Scheduled appointments" icon={Clock} color="orange" />
        <StatCard title="Finished" value={String(completed)} description="Finished consultations" icon={HeartPulse} color="green" />
        <StatCard title="Cancelled" value={String(cancelled)} description="Cancelled appointments" icon={XCircle} color="purple" />
      </section>

      {next && (
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#102A56]">Next Appointment</h2>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Stethoscope size={22} />
              </div>
              <div>
                <p className="font-bold text-slate-800">{next.doctorName}</p>
                <p className="text-sm text-slate-400">
                  {next.appointmentDateKey} · {next.slot?.startTime}
                  {next.doctorSpecialization ? ` · ${next.doctorSpecialization}` : ""}
                </p>
              </div>
            </div>
            <StatusBadge status={next.status} />
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#102A56]">Recent Appointments</h2>
            <p className="mt-1 text-sm text-slate-400">Your latest appointment activity</p>
          </div>
          <Link href="/dashboard/patient/appointments" className="text-sm font-semibold text-blue-600">
            View All
          </Link>
        </div>

        <div className="mt-6">
          {recentList.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="No appointments yet"
              description="Find a doctor and book your first appointment."
              actionHref="/doctors"
              actionLabel="Explore Doctors"
            />
          ) : (
            <ul className="divide-y divide-slate-50">
              {recentList.map((appointment) => (
                <li key={appointment._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold text-slate-800">{appointment.doctorName}</p>
                    <p className="text-sm text-slate-400">
                      {appointment.appointmentDateKey} · {appointment.slot?.startTime}
                    </p>
                  </div>
                  <StatusBadge status={appointment.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
