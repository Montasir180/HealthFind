import Link from "next/link";

import { requireRole } from "@/lib/auth-guard";
import ChangePasswordForm from "@/components/dashboard/ChangePasswordForm";

export const instant = false;

export default async function PatientSettingsPage() {
  await requireRole(["patient"]);

  return (
    <div className="w-full max-w-[900px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Settings</h1>
        <p className="mt-1 text-sm text-slate-400">Account security and preferences.</p>
      </div>

      <ChangePasswordForm />

      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <h2 className="font-bold text-[#102A56]">Profile</h2>
        <p className="mt-1 text-sm text-slate-400">Update your personal details, phone and emergency contact.</p>
        <Link
          href="/dashboard/patient/profile"
          className="mt-4 inline-flex rounded-xl bg-blue-50 px-5 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-100"
        >
          Edit Profile
        </Link>
      </div>
    </div>
  );
}
