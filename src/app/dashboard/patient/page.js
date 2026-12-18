import {
  CalendarDays,
  Clock,
  CreditCard,
  HeartPulse,
  ArrowRight,
} from "lucide-react";

import Link from "next/link";
import StatCard from "@/components/dashboard/StatCard";
import { requireRole } from "@/lib/auth-guard";

// Session-dependent page: cannot be prerendered into the static shell.
export const instant = false;

export default async function PatientDashboard() {
  const session = await requireRole(["patient"]);

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 py-6 space-y-8">

      {/* Welcome Section */}
      <section className="rounded-3xl bg-gradient-to-r from-[#102A56] to-[#123EAD] p-7 sm:p-10 text-white">

        <p className="text-sm font-medium text-blue-200">
          Patient Dashboard
        </p>

        <h1 className="mt-3 text-3xl sm:text-4xl font-bold">
          Hello, {session.user.name}!
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100">
          Manage your appointments, discover healthcare professionals
          and keep track of your health journey.
        </p>

        <Link
          href="/doctors"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#123EAD] hover:bg-blue-50"
        >
          Find a Doctor
          <ArrowRight size={17} />
        </Link>

      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Total Appointments"
          value="0"
          description="All your appointments"
          icon={CalendarDays}
          color="blue"
        />

        <StatCard
          title="Upcoming"
          value="0"
          description="Scheduled appointments"
          icon={Clock}
          color="orange"
        />

        <StatCard
          title="Completed"
          value="0"
          description="Completed consultations"
          icon={HeartPulse}
          color="green"
        />

        <StatCard
          title="Total Payments"
          value="৳0"
          description="Your payment history"
          icon={CreditCard}
          color="purple"
        />

      </section>

      {/* Recent Appointments */}
      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

        <div className="flex items-center justify-between">

          <div>
            <h2 className="text-xl font-bold text-[#102A56]">
              Recent Appointments
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Your latest appointment activity
            </p>
          </div>

          <Link
            href="/dashboard/patient/appointments"
            className="text-sm font-semibold text-blue-600"
          >
            View All
          </Link>

        </div>

        <div className="mt-8 rounded-2xl border border-dashed border-slate-200 py-12 text-center">

          <CalendarDays
            size={38}
            className="mx-auto text-slate-300"
          />

          <h3 className="mt-4 font-bold text-slate-700">
            No appointments yet
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Find a doctor and book your first appointment.
          </p>

          <Link
            href="/doctors"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#123EAD] px-5 py-3 text-sm font-semibold text-white"
          >
            Explore Doctors
            <ArrowRight size={16} />
          </Link>

        </div>

      </section>

    </div>
  );
}