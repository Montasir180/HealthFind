import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import ClinicDoctorsManager from "@/components/dashboard/ClinicDoctorsManager";

export const instant = false;

export default async function ClinicDoctorsPage() {
  const session = await requireRole(["operator"]);
  if (session.user.operatorType !== "clinic") {
    redirect("/dashboard/operator/appointments");
  }

  const db = await getDatabase();
  const [links, doctors] = await Promise.all([
    db.collection("clinicDoctors").find({ clinicId: session.user.id }).sort({ createdAt: -1 }).toArray(),
    db
      .collection("doctors")
      .find(
        { verificationStatus: "approved", isActive: true },
        { projection: { userId: 1, name: 1, specialization: 1, hospitalName: 1, qualification: 1, experience: 1 } }
      )
      .sort({ name: 1 })
      .toArray(),
  ]);

  const byId = new Map(doctors.map((d) => [d.userId, d]));
  const associations = links
    .map((link) => ({
      associationId: link._id.toString(),
      isActive: link.isActive !== false,
      doctor: byId.get(link.doctorId) || null,
    }))
    .filter((entry) => entry.doctor);

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Clinic Doctors</h1>
        <p className="mt-1 text-sm text-slate-400">
          Doctors associated with your clinic. Only approved doctors can be added; verification remains admin-managed.
        </p>
      </div>
      <ClinicDoctorsManager associations={associations} availableDoctors={doctors} />
    </div>
  );
}
