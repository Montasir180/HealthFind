import {
  Users,
  Stethoscope,
  CalendarDays,
  ShieldCheck,
  Building2,
  ArrowRight,
  Clock,
} from "lucide-react";

import Link from "next/link";
import StatCard from "@/components/dashboard/StatCard";
import BarChart from "@/components/dashboard/BarChart";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import { appointmentsByMonth, appointmentsByStatus } from "@/lib/analytics";

// Session-dependent page: cannot be prerendered into the static shell.
export const instant = false;

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default async function AdminDashboard() {
  const session = await requireRole(["admin"]);
  const db = await getDatabase();

  const [
    totalUsers,
    totalPatients,
    totalDoctors,
    totalClinics,
    pendingDoctors,
    pendingClinics,
    totalAppointments,
    completedAppointments,
    cancelledAppointments,
    recentUsers,
    recentAppointments,
    byMonth,
    byStatus,
  ] = await Promise.all([
    db.collection("user").countDocuments({}),
    db.collection("user").countDocuments({ role: "patient" }),
    db.collection("doctors").countDocuments({}),
    db.collection("clinics").countDocuments({}),
    db.collection("doctors").countDocuments({ verificationStatus: "pending" }),
    db.collection("clinics").countDocuments({ verificationStatus: "pending" }),
    db.collection("appointments").countDocuments({}),
    db.collection("appointments").countDocuments({ status: { $in: ["finished", "completed"] } }),
    db.collection("appointments").countDocuments({ status: "cancelled" }),
    db.collection("user").find({}, { projection: { name: 1, email: 1, role: 1, operatorType: 1, createdAt: 1 } }).sort({ createdAt: -1 }).limit(5).toArray(),
    db.collection("appointments").find({}).sort({ createdAt: -1 }).limit(5).toArray(),
    appointmentsByMonth({}, 6),
    appointmentsByStatus({}),
  ]);

  const pendingTotal = pendingDoctors + pendingClinics;

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 py-6 space-y-8">
      <section className="rounded-3xl bg-gradient-to-r from-[#102A56] to-[#123EAD] p-7 sm:p-10 text-white">
        <div className="flex items-center gap-2 text-sm font-medium text-blue-200">
          <ShieldCheck size={17} />
          Administration
        </div>
        <h1 className="mt-3 text-3xl sm:text-4xl font-bold">Welcome, {session.user.name}!</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100">
          Manage HealthFind users, verify healthcare professionals, monitor appointments and oversee platform activities.
        </p>
        {pendingTotal > 0 && (
          <Link
            href="/dashboard/admin/verifications"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#123EAD] hover:bg-blue-50"
          >
            <Clock size={16} />
            {pendingTotal} pending verification{pendingTotal === 1 ? "" : "s"}
            <ArrowRight size={16} />
          </Link>
        )}
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard title="Total Users" value={String(totalUsers)} description={`${totalPatients} patients`} icon={Users} color="blue" />
        <StatCard title="Doctors" value={String(totalDoctors)} description={`${pendingDoctors} pending verification`} icon={Stethoscope} color="green" />
        <StatCard title="Clinics" value={String(totalClinics)} description={`${pendingClinics} pending verification`} icon={Building2} color="orange" />
        <StatCard
          title="Appointments"
          value={String(totalAppointments)}
          description={`${completedAppointments} completed · ${cancelledAppointments} cancelled`}
          icon={CalendarDays}
          color="purple"
        />
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-[#102A56]">Appointments by Month</h2>
          <p className="text-sm text-slate-400">Last 6 months</p>
          <BarChart data={byMonth} emptyMessage="No appointments in the last 6 months" />
        </div>
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-[#102A56]">Appointment Statuses</h2>
          <p className="text-sm text-slate-400">All appointments</p>
          <BarChart data={byStatus} emptyMessage="No appointments yet" />
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[#102A56]">Recent Registrations</h2>
            <Link href="/dashboard/admin/users" className="text-sm font-semibold text-blue-600">View All</Link>
          </div>
          {recentUsers.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">No users registered yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-50">
              {recentUsers.map((user) => (
                <li key={user._id.toString()} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-semibold text-slate-800">{user.name}</p>
                    <p className="text-xs text-slate-400">{user.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs capitalize text-slate-500">{user.role}{user.operatorType && user.operatorType !== "none" ? ` · ${user.operatorType}` : ""}</p>
                    <p className="text-xs text-slate-400">{formatDate(user.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[#102A56]">Recent Appointments</h2>
            <Link href="/dashboard/admin/appointments" className="text-sm font-semibold text-blue-600">View All</Link>
          </div>
          {recentAppointments.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">No appointments booked yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-50">
              {recentAppointments.map((appointment) => (
                <li key={appointment._id.toString()} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-semibold text-slate-800">{appointment.appointmentDateKey || formatDate(appointment.appointmentDate)}</p>
                    <p className="text-xs text-slate-400">{appointment.slot?.startTime || ""}</p>
                  </div>
                  <StatusBadge status={appointment.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold text-[#102A56]">Platform Management</h2>
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[
            { title: "Verifications", description: "Approve or reject doctor and clinic applications.", href: "/dashboard/admin/verifications", icon: ShieldCheck },
            { title: "User Management", description: "Search users and disable or reactivate accounts.", href: "/dashboard/admin/users", icon: Users },
            { title: "Doctors", description: "Browse doctor profiles and verification states.", href: "/dashboard/admin/doctors", icon: Stethoscope },
            { title: "Clinics", description: "Browse clinic profiles and verification states.", href: "/dashboard/admin/clinics", icon: Building2 },
            { title: "Appointments", description: "Monitor all platform appointments.", href: "/dashboard/admin/appointments", icon: CalendarDays },
            { title: "Analytics", description: "Platform growth and appointment trends.", href: "/dashboard/admin/analytics", icon: ArrowRight },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon size={23} />
                </div>
                <h3 className="mt-5 font-bold text-[#102A56]">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-500">{item.description}</p>
                <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-blue-600">
                  Manage
                  <ArrowRight size={16} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
