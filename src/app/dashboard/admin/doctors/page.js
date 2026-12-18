import { Suspense } from "react";
import { Stethoscope } from "lucide-react";

import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import EmptyState from "@/components/dashboard/EmptyState";
import StatusBadge from "@/components/dashboard/StatusBadge";
import PaginationLinks from "@/components/dashboard/PaginationLinks";

export const instant = false;

const inputClass =
  "rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-[#123EAD]";

async function DoctorsInner({ searchParams }) {
  await requireRole(["admin"]);
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);
  const limit = 15;

  const db = await getDatabase();
  const filter = {};
  if (params.verificationStatus && ["pending", "approved", "rejected", "suspended"].includes(params.verificationStatus)) {
    filter.verificationStatus = params.verificationStatus;
  }
  if (params.q?.trim()) {
    const regex = { $regex: params.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    filter.$or = [{ name: regex }, { specialization: regex }];
  }

  const [doctors, total] = await Promise.all([
    db.collection("doctors").find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
    db.collection("doctors").countDocuments(filter),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const buildHref = (p) => {
    const query = new URLSearchParams();
    if (params.q) query.set("q", params.q);
    if (params.verificationStatus) query.set("verificationStatus", params.verificationStatus);
    query.set("page", String(p));
    return `/dashboard/admin/doctors?${query.toString()}`;
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Doctors</h1>
        <p className="mt-1 text-sm text-slate-400">Doctor profiles and verification states. {total} found.</p>
      </div>

      <form method="get" className="flex flex-wrap gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <input name="q" defaultValue={params.q || ""} placeholder="Search name or specialization..." className={`${inputClass} min-w-52 flex-1`} />
        <select name="verificationStatus" defaultValue={params.verificationStatus || ""} className={inputClass}>
          <option value="">All verification states</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="suspended">Suspended</option>
        </select>
        <button type="submit" className="rounded-xl bg-[#123EAD] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#102A56]">Filter</button>
        <a href="/dashboard/admin/doctors" className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Reset</a>
      </form>

      {doctors.length === 0 ? (
        <EmptyState icon={Stethoscope} title="No doctors found" description="Doctor registrations will appear here." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3 font-semibold">Doctor</th>
                  <th className="px-5 py-3 font-semibold">Specialization</th>
                  <th className="px-5 py-3 font-semibold">Workplace</th>
                  <th className="px-5 py-3 font-semibold">Experience</th>
                  <th className="px-5 py-3 font-semibold">Verification</th>
                  <th className="px-5 py-3 font-semibold">Active</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((doctor) => (
                  <tr key={doctor._id.toString()} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                    <td className="px-5 py-4">
                      <span className="font-medium text-slate-800">{doctor.name}</span>
                      <span className="block text-xs text-slate-400">{doctor.email}</span>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{doctor.specialization || "—"}</td>
                    <td className="px-5 py-4 text-slate-600">{doctor.hospitalName || "—"}</td>
                    <td className="px-5 py-4 text-slate-600">{doctor.experience} yrs</td>
                    <td className="px-5 py-4"><StatusBadge status={doctor.verificationStatus} /></td>
                    <td className="px-5 py-4"><StatusBadge status={doctor.isActive ? "active" : "inactive"} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginationLinks page={page} totalPages={totalPages} buildHref={buildHref} />
        </>
      )}
    </div>
  );
}

export default function AdminDoctorsPage({ searchParams }) {
  return (
    <Suspense fallback={<div className="px-6 py-10 text-sm text-slate-400">Loading doctors...</div>}>
      <DoctorsInner searchParams={searchParams} />
    </Suspense>
  );
}
