"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  CalendarDays,
  Stethoscope,
  Users,
  UserRound,
  Settings,
  CreditCard,
  FileText,
  Clock,
  BarChart3,
  ShieldCheck,
  Building2,
  ClipboardList,
  X,
  HeartPulse,
  Home,
} from "lucide-react";

const navigation = {
  patient: [
    { label: "Overview", href: "/dashboard/patient", icon: LayoutDashboard },
    { label: "My Appointments", href: "/dashboard/patient/appointments", icon: CalendarDays },
    { label: "Find Doctors", href: "/doctors", icon: Stethoscope },
    { label: "Medical History", href: "/dashboard/patient/medical-history", icon: FileText },
    { label: "Prescriptions", href: "/dashboard/patient/prescriptions", icon: ClipboardList },
    { label: "Favorite Doctors", href: "/dashboard/patient/favorites", icon: HeartPulse },
    { label: "My Profile", href: "/dashboard/patient/profile", icon: UserRound },
    { label: "Settings", href: "/dashboard/patient/settings", icon: Settings },
    { label: "Back to Home", href: "/", icon: Home },
  ],

  doctor: [
    { label: "Overview", href: "/dashboard/operator", icon: LayoutDashboard },
    { label: "Appointments", href: "/dashboard/operator/appointments", icon: CalendarDays },
    { label: "Patient Queue", href: "/dashboard/operator/patient-queue", icon: Users },
    { label: "Patients", href: "/dashboard/operator/patients", icon: UserRound },
    { label: "Availability", href: "/dashboard/operator/availability", icon: Clock },
    { label: "Prescriptions", href: "/dashboard/operator/prescriptions", icon: FileText },
    { label: "Earnings", href: "/dashboard/operator/earnings", icon: CreditCard },
    { label: "Analytics", href: "/dashboard/operator/analytics", icon: BarChart3 },
    { label: "Profile", href: "/dashboard/operator/profile", icon: UserRound },
    { label: "Back to Home", href: "/", icon: Home },
  ],

  clinic: [
    { label: "Overview", href: "/dashboard/operator", icon: LayoutDashboard },
    { label: "Doctors", href: "/dashboard/operator/doctors", icon: Stethoscope },
    { label: "Appointments", href: "/dashboard/operator/appointments", icon: CalendarDays },
    { label: "Patients", href: "/dashboard/operator/patients", icon: Users },
    { label: "Departments", href: "/dashboard/operator/departments", icon: Building2 },
    { label: "Analytics", href: "/dashboard/operator/analytics", icon: BarChart3 },
    { label: "Profile", href: "/dashboard/operator/profile", icon: UserRound },
    { label: "Back to Home", href: "/", icon: Home },
  ],

  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Doctors", href: "/dashboard/admin/doctors", icon: Stethoscope },
    { label: "Clinics", href: "/dashboard/admin/clinics", icon: Building2 },
    { label: "Verifications", href: "/dashboard/admin/verifications", icon: ShieldCheck },
    { label: "Appointments", href: "/dashboard/admin/appointments", icon: CalendarDays },
    { label: "Departments", href: "/dashboard/admin/departments", icon: ClipboardList },
    { label: "Reviews", href: "/dashboard/admin/reviews", icon: FileText },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
    { label: "Analytics", href: "/dashboard/admin/analytics", icon: BarChart3 },
    { label: "Settings", href: "/dashboard/admin/settings", icon: Settings },
    { label: "Back to Home", href: "/", icon: Home },
  ],
};

const roleNames = {
  patient: "Patient Portal",
  doctor: "Doctor Portal",
  clinic: "Clinic Portal",
  operator: "Operator Portal",
  admin: "Administration",
};

export default function DashboardSidebar({
  role,
  operatorType,
  sidebarOpen,
  setSidebarOpen,
}) {
  const pathname = usePathname();

  const navKey =
    role === "operator"
      ? operatorType === "clinic"
        ? "clinic"
        : "doctor"
      : role;

  const items = navigation[navKey] || navigation.patient;
  const portalName = roleNames[navKey] || roleNames[role];

  return (
    <>
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >

        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">

          <Link href="/" className="flex items-center gap-3">

            <Image
              src="/Glossy Blue Interlocking Cross Logo.png"
              alt="HealthFind"
              width={40}
              height={40}
            />

            <span className="text-xl font-bold text-[#102A56]">
              HealthFind
            </span>

          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-500"
          >
            <X size={22} />
          </button>

        </div>

        {/* Portal */}
        <div className="px-6 py-6">

          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Workspace
          </p>

          <div className="mt-3 flex items-center gap-3 rounded-xl bg-blue-50 p-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <HeartPulse size={21} />
            </div>

            <div>
              <p className="text-sm font-bold text-[#102A56]">
                {portalName}
              </p>

              <p className="text-xs text-slate-500">
                HealthFind Dashboard
              </p>
            </div>

          </div>

        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 pb-6">

          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-widest text-slate-400">
            Main Menu
          </p>

          <div className="space-y-1">

            {items.map((item) => {
              const Icon = item.icon;

              const active = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-[#123EAD] text-white shadow-lg shadow-blue-900/10"
                      : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >

                  <Icon size={19} />

                  {item.label}

                </Link>
              );
            })}

          </div>

        </nav>

      </aside>

    </>
  );
}