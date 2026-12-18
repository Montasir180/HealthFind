import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import DepartmentsManager from "@/components/dashboard/DepartmentsManager";

export const instant = false;

export default async function ClinicDepartmentsPage() {
  const session = await requireRole(["operator"]);
  if (session.user.operatorType !== "clinic") {
    redirect("/dashboard/operator/appointments");
  }

  const db = await getDatabase();
  const departments = await db
    .collection("departments")
    .find({ clinicId: session.user.id })
    .sort({ name: 1 })
    .toArray();

  return (
    <div className="w-full max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Departments</h1>
        <p className="mt-1 text-sm text-slate-400">Manage your clinic&apos;s departments and specialties.</p>
      </div>
      <DepartmentsManager
        departments={departments.map((d) => ({ ...d, _id: d._id.toString() }))}
        apiBase="/api/clinic/departments"
      />
    </div>
  );
}
