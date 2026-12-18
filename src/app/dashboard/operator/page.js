
import {
  CalendarDays,
  Users,
  CreditCard,
  Star,
  Clock,
  ArrowRight,
} from "lucide-react";

import Link from "next/link";
import StatCard from "@/components/dashboard/StatCard";
import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import { enrichAppointments } from "@/lib/appointments";
import StatusBadge from "@/components/dashboard/StatusBadge";

export const instant = false;

export default async function OperatorDashboard() {
  const session = await requireRole(["operator"]);

  const operatorType = session.user.operatorType;
  const userId = session.user.id;

  const db = await getDatabase();

  // Get operator profile
  const profileCollection =
    operatorType === "doctor" ? "doctors" : "clinics";

  const profile = await db.collection(profileCollection).findOne({
    userId,
  });

  let todaySchedule = [];

  // Default statistics
  let statistics = {
    totalAppointments: 0,
    todayAppointments: 0,
    pendingAppointments: 0,
    completedAppointments: 0,
    totalPatients: 0,
  };

  // Only approved operators can view operational statistics
  if (session.user.operatorStatus === "approved" && profile) {
    const appointmentFilter =
      operatorType === "doctor"
        ? { doctorId: userId }
        : { clinicId: userId };

    const appointments = db.collection("appointments");

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [
      totalAppointments,
      todayAppointments,
      pendingAppointments,
      completedAppointments,
      patients,
    ] = await Promise.all([
      appointments.countDocuments(appointmentFilter),

      appointments.countDocuments({
        ...appointmentFilter,
        appointmentDate: {
          $gte: today,
          $lt: tomorrow,
        },
      }),

      appointments.countDocuments({
        ...appointmentFilter,
        status: "pending",
      }),

      appointments.countDocuments({
        ...appointmentFilter,
        status: { $in: ["finished", "completed"] },
      }),

      appointments.distinct("patientId", appointmentFilter),
    ]);

    statistics = {
      totalAppointments,
      todayAppointments,
      pendingAppointments,
      completedAppointments,
      totalPatients: patients.length,
    };

    const todayRaw = await appointments
      .find({ ...appointmentFilter, appointmentDate: { $gte: today, $lt: tomorrow } })
      .sort({ "slot.startTime": 1 })
      .limit(10)
      .toArray();
    todaySchedule = await enrichAppointments(todayRaw);
  }

  const statCards = [
    {
      title: "Appointments",
      value: statistics.totalAppointments.toString(),
      description: "Total appointments",
      icon: CalendarDays,
      color: "blue",
    },
    {
      title: "Patients",
      value: statistics.totalPatients.toString(),
      description: "Total patients",
      icon: Users,
      color: "green",
    },
    {
      title: "Pending",
      value: statistics.pendingAppointments.toString(),
      description: "Awaiting confirmation",
      icon: Clock,
      color: "purple",
    },
    {
      title: "Finished",
      value: statistics.completedAppointments.toString(),
      description: "Finished consultations",
      icon: Star,
      color: "orange",
    },
  ];

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 py-6 space-y-8">

      {/* Welcome Section */}
      <section className="rounded-3xl bg-gradient-to-r from-[#102A56] to-[#123EAD] p-7 sm:p-10 text-white">

        <p className="text-sm font-medium text-blue-200">
          {operatorType === "doctor"
            ? "Doctor Dashboard"
            : "Clinic Dashboard"}
        </p>

        <h1 className="mt-3 text-3xl sm:text-4xl font-bold">
          Welcome, {session.user.name}!
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100">
          Manage your appointments, patients and healthcare
          services from one place.
        </p>

        <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-amber-400/20 px-4 py-2 text-sm font-semibold text-amber-200">
          <Clock size={16} />

          {session.user.operatorStatus === "approved"
            ? "Verified Operator"
            : "Pending Verification"}
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {statCards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}

      </section>

      {/* Today's Appointments */}
      <section className="rounded-2xl border border-slate-100 bg-white p-6">
        <h2 className="text-lg font-bold text-[#102A56]">
          Today&apos;s Appointments
        </h2>

        <p className="mt-2 text-3xl font-bold text-[#123EAD]">
          {statistics.todayAppointments}
        </p>

        <p className="mt-1 text-sm text-slate-500">
          Appointments scheduled for today.
        </p>
      </section>

      {/* Today's Schedule */}
      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#102A56]">Today&apos;s Schedule</h2>
          <Link href="/dashboard/operator/appointments" className="text-sm font-semibold text-blue-600">
            View All
          </Link>
        </div>
        {todaySchedule.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">No appointments scheduled for today.</p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-50">
            {todaySchedule.map((appointment) => (
              <li key={appointment._id.toString()} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-semibold text-slate-800">
                    {appointment.slot?.startTime || "—"} · {operatorType === "doctor" ? appointment.patientName || "Patient" : appointment.doctorName || "Doctor"}
                  </p>
                  {appointment.reason && <p className="text-sm text-slate-400">{appointment.reason}</p>}
                </div>
                <StatusBadge status={appointment.status} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Quick Actions */}
      <section>

        <h2 className="text-xl font-bold text-[#102A56]">
          Quick Actions
        </h2>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

          {[
            {
              title: "Manage Appointments",
              description: "View and manage patient bookings.",
              href: "/dashboard/operator/appointments",
              icon: CalendarDays,
            },
            {
              title: "Manage Availability",
              description: "Create and manage appointment slots.",
              href: "/dashboard/operator/availability",
              icon: Clock,
            },
            {
              title: "Patient Records",
              description: "Access your patient information.",
              href: "/dashboard/operator/patients",
              icon: Users,
            },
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

                <h3 className="mt-5 font-bold text-[#102A56]">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {item.description}
                </p>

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
