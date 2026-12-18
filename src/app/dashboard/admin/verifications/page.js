import { ShieldCheck, Stethoscope, Building2 } from "lucide-react";

import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import EmptyState from "@/components/dashboard/EmptyState";
import { VerificationActions } from "@/components/dashboard/AdminActions";

export const instant = false;

function DoctorCard({ doctor }) {
  return (
    <article className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Stethoscope size={22} />
          </div>
          <div>
            <h3 className="font-bold text-[#102A56]">{doctor.name}</h3>
            <p className="text-sm text-slate-400">{doctor.email}</p>
            <dl className="mt-3 space-y-1 text-sm text-slate-600">
              <div><dt className="inline font-semibold text-slate-800">Specialization: </dt><dd className="inline">{doctor.specialization || "—"}</dd></div>
              <div><dt className="inline font-semibold text-slate-800">Qualification: </dt><dd className="inline">{doctor.qualification || "—"}</dd></div>
              <div><dt className="inline font-semibold text-slate-800">Medical license: </dt><dd className="inline">{doctor.medicalLicense || "—"}</dd></div>
              <div><dt className="inline font-semibold text-slate-800">Experience: </dt><dd className="inline">{doctor.experience ?? 0} years</dd></div>
              <div><dt className="inline font-semibold text-slate-800">Workplace: </dt><dd className="inline">{doctor.hospitalName || "—"}</dd></div>
            </dl>
          </div>
        </div>
        <VerificationActions application={{ _id: doctor._id.toString(), type: "doctor", verificationStatus: doctor.verificationStatus }} />
      </div>
    </article>
  );
}

function ClinicCard({ clinic }) {
  return (
    <article className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Building2 size={22} />
          </div>
          <div>
            <h3 className="font-bold text-[#102A56]">{clinic.name}</h3>
            <p className="text-sm text-slate-400">{clinic.email}</p>
            <dl className="mt-3 space-y-1 text-sm text-slate-600">
              <div><dt className="inline font-semibold text-slate-800">Registration number: </dt><dd className="inline">{clinic.registrationNumber || "—"}</dd></div>
              <div><dt className="inline font-semibold text-slate-800">Address: </dt><dd className="inline">{clinic.address || "—"}</dd></div>
              <div><dt className="inline font-semibold text-slate-800">Phone: </dt><dd className="inline">{clinic.phone || "—"}</dd></div>
            </dl>
          </div>
        </div>
        <VerificationActions application={{ _id: clinic._id.toString(), type: "clinic", verificationStatus: clinic.verificationStatus }} />
      </div>
    </article>
  );
}

export default async function AdminVerificationsPage() {
  await requireRole(["admin"]);
  const db = await getDatabase();

  const [doctors, clinics] = await Promise.all([
    db.collection("doctors").find({ verificationStatus: "pending" }).sort({ createdAt: -1 }).limit(100).toArray(),
    db.collection("clinics").find({ verificationStatus: "pending" }).sort({ createdAt: -1 }).limit(100).toArray(),
  ]);

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Verifications</h1>
        <p className="mt-1 text-sm text-slate-400">
          Review applications and approve, reject or suspend. Decisions update public listing eligibility and are audit-logged.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#102A56]">Pending Doctors ({doctors.length})</h2>
        {doctors.length === 0 ? (
          <EmptyState icon={ShieldCheck} title="No pending doctor applications" description="New doctor registrations awaiting review will appear here." />
        ) : (
          doctors.map((doctor) => <DoctorCard key={doctor._id.toString()} doctor={doctor} />)
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#102A56]">Pending Clinics ({clinics.length})</h2>
        {clinics.length === 0 ? (
          <EmptyState icon={ShieldCheck} title="No pending clinic applications" description="New clinic registrations awaiting review will appear here." />
        ) : (
          clinics.map((clinic) => <ClinicCard key={clinic._id.toString()} clinic={clinic} />)
        )}
      </section>
    </div>
  );
}
