import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import DepartmentsManager from "@/components/dashboard/DepartmentsManager";

export const instant = false;

export default async function AdminDepartmentsPage() {
  await requireRole(["admin"]);
  const db = await getDatabase();
  const departments = await db
    .collection("departments")
    .find({ clinicId: null })
    .sort({ name: 1 })
    .toArray();

  return (
    <div className="w-full max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Departments</h1>
        <p className="mt-1 text-sm text-slate-400">Platform-wide departments. Clinic-specific departments are managed by each clinic.</p>
      </div>
      <DepartmentsManager
        departments={departments.map((d) => ({ ...d, _id: d._id.toString() }))}
        apiBase="/api/admin/departments"
      />
    </div>
  );
}
