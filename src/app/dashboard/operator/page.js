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

// Session-dependent page: cannot be prerendered into the static shell.
export const instant = false;

export default async function OperatorDashboard() {
  const session = await requireRole(["operator"]);

  const operatorType = session.user.operatorType;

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

        <StatCard
          title="Appointments"
          value="0"
          description="Total appointments"
          icon={CalendarDays}
          color="blue"
        />

        <StatCard
          title="Patients"
          value="0"
          description="Total patients"
          icon={Users}
          color="green"
        />

        <StatCard
          title="Earnings"
          value="৳0"
          description="Total earnings"
          icon={CreditCard}
          color="purple"
        />

        <StatCard
          title="Rating"
          value="—"
          description="Patient reviews"
          icon={Star}
          color="orange"
        />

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