import {
  Users,
  Stethoscope,
  CalendarDays,
  CreditCard,
  ShieldCheck,
  Building2,
  ArrowRight,
} from "lucide-react";

import Link from "next/link";
import StatCard from "@/components/dashboard/StatCard";
import { requireRole } from "@/lib/auth-guard";

// Session-dependent page: cannot be prerendered into the static shell.
export const instant = false;

export default async function AdminDashboard() {
  const session = await requireRole(["admin"]);

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 py-6 space-y-8">

      {/* Welcome Section */}
      <section className="rounded-3xl bg-gradient-to-r from-[#102A56] to-[#123EAD] p-7 sm:p-10 text-white">

        <div className="flex items-center gap-2 text-sm font-medium text-blue-200">
          <ShieldCheck size={17} />
          Administration
        </div>

        <h1 className="mt-3 text-3xl sm:text-4xl font-bold">
          Welcome, {session.user.name}!
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100">
          Manage HealthFind users, verify healthcare professionals,
          monitor appointments and oversee platform activities.
        </p>

      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Total Users"
          value="0"
          description="Registered users"
          icon={Users}
          color="blue"
        />

        <StatCard
          title="Doctors"
          value="0"
          description="Registered doctors"
          icon={Stethoscope}
          color="green"
        />

        <StatCard
          title="Appointments"
          value="0"
          description="Total bookings"
          icon={CalendarDays}
          color="orange"
        />

        <StatCard
          title="Revenue"
          value="৳0"
          description="Platform revenue"
          icon={CreditCard}
          color="purple"
        />

      </section>

      {/* Platform Management */}
      <section>

        <h2 className="text-xl font-bold text-[#102A56]">
          Platform Management
        </h2>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

          {[
            {
              title: "Doctor Verification",
              description: "Review doctor credentials and licenses.",
              href: "/dashboard/admin/verifications",
              icon: ShieldCheck,
            },
            {
              title: "User Management",
              description: "Manage patient and operator accounts.",
              href: "/dashboard/admin/users",
              icon: Users,
            },
            {
              title: "Clinic Management",
              description: "Review and manage registered clinics.",
              href: "/dashboard/admin/clinics",
              icon: Building2,
            },
            {
              title: "Appointments",
              description: "Monitor all platform appointments.",
              href: "/dashboard/admin/appointments",
              icon: CalendarDays,
            },
            {
              title: "Doctors",
              description: "Manage doctor profiles and departments.",
              href: "/dashboard/admin/doctors",
              icon: Stethoscope,
            },
            {
              title: "Transactions",
              description: "Monitor payments and transactions.",
              href: "/dashboard/admin/transactions",
              icon: CreditCard,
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