import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import PatientProfileForm from "@/components/dashboard/PatientProfileForm";

export const instant = false;

export default async function PatientProfilePage() {
  const session = await requireRole(["patient"]);
  const db = await getDatabase();
  const profile = await db.collection("patients").findOne({ userId: session.user.id });

  return (
    <div className="w-full max-w-[900px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">My Profile</h1>
        <p className="mt-1 text-sm text-slate-400">Manage your personal information.</p>
      </div>
      <PatientProfileForm
        initial={{
          name: session.user.name,
          email: session.user.email,
          phone: profile?.phone || "",
          dateOfBirth: profile?.dateOfBirth || "",
          gender: profile?.gender || "",
          address: profile?.address || "",
          emergencyContact: profile?.emergencyContact || "",
        }}
      />
    </div>
  );
}
