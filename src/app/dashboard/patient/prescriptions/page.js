import { FileText } from "lucide-react";

import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import EmptyState from "@/components/dashboard/EmptyState";

export const instant = false;

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default async function PatientPrescriptionsPage() {
  const session = await requireRole(["patient"]);
  const db = await getDatabase();

  const prescriptions = await db
    .collection("prescriptions")
    .find({ patientId: session.user.id })
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray();

  const doctorIds = [...new Set(prescriptions.map((p) => p.doctorId))];
  const doctors = doctorIds.length
    ? await db.collection("doctors").find({ userId: { $in: doctorIds } }, { projection: { userId: 1, name: 1, specialization: 1 } }).toArray()
    : [];
  const doctorById = new Map(doctors.map((d) => [d.userId, d]));

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Prescriptions</h1>
        <p className="mt-1 text-sm text-slate-400">Prescriptions issued by your doctors.</p>
      </div>

      {prescriptions.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No prescriptions yet"
          description="Prescriptions from completed consultations will appear here."
        />
      ) : (
        <div className="space-y-4">
          {prescriptions.map((prescription) => {
            const doctor = doctorById.get(prescription.doctorId);
            return (
              <article key={prescription._id.toString()} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-[#102A56]">{doctor?.name || "Doctor"}</h2>
                    <p className="text-sm text-slate-400">
                      {doctor?.specialization ? `${doctor.specialization} · ` : ""}
                      {formatDate(prescription.createdAt)}
                    </p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {prescription.diagnosis}
                  </span>
                </div>
                <ul className="mt-4 divide-y divide-slate-50">
                  {(prescription.medications || []).map((med, index) => (
                    <li key={index} className="py-2.5 text-sm">
                      <span className="font-semibold text-slate-800">{med.name}</span>
                      <span className="text-slate-500">
                        {med.dosage ? ` — ${med.dosage}` : ""}
                        {med.frequency ? ` · ${med.frequency}` : ""}
                        {med.duration ? ` · ${med.duration}` : ""}
                      </span>
                      {med.instructions && <span className="block text-xs text-slate-400">{med.instructions}</span>}
                    </li>
                  ))}
                </ul>
                {prescription.notes && (
                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">{prescription.notes}</p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
