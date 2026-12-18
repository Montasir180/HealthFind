import { FileText, FolderOpen } from "lucide-react";

import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import EmptyState from "@/components/dashboard/EmptyState";

export const instant = false;

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default async function MedicalHistoryPage() {
  const session = await requireRole(["patient"]);
  const db = await getDatabase();

  const [records, prescriptions] = await Promise.all([
    db.collection("medicalRecords").find({ patientId: session.user.id }).sort({ createdAt: -1 }).limit(50).toArray(),
    db.collection("prescriptions").find({ patientId: session.user.id }).sort({ createdAt: -1 }).limit(50).toArray(),
  ]);

  const doctorIds = [...new Set([...records, ...prescriptions].map((r) => r.doctorId))];
  const doctors = doctorIds.length
    ? await db.collection("doctors").find({ userId: { $in: doctorIds } }, { projection: { userId: 1, name: 1 } }).toArray()
    : [];
  const doctorById = new Map(doctors.map((d) => [d.userId, d]));

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Medical History</h1>
        <p className="mt-1 text-sm text-slate-400">Your visit records and prescriptions. Only you can view this.</p>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#102A56]">Visit Records</h2>
        {records.length === 0 ? (
          <EmptyState icon={FolderOpen} title="No medical records yet" description="Visit notes recorded by your doctors will appear here." />
        ) : (
          records.map((record) => (
            <article key={record._id.toString()} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-800">{record.diagnosis || "Visit record"}</h3>
                  <p className="text-sm text-slate-400">
                    {doctorById.get(record.doctorId)?.name || "Doctor"} · {formatDate(record.createdAt)}
                  </p>
                </div>
              </div>
              {record.notes && <p className="mt-3 text-sm leading-6 text-slate-600">{record.notes}</p>}
              {record.documents?.length > 0 && (
                <ul className="mt-3 space-y-1">
                  {record.documents.map((doc, i) => (
                    <li key={i} className="text-sm text-blue-600">
                      {doc.url ? (
                        <a href={doc.url} target="_blank" rel="noreferrer" className="hover:underline">{doc.name}</a>
                      ) : (
                        doc.name
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#102A56]">Prescriptions</h2>
        {prescriptions.length === 0 ? (
          <EmptyState icon={FileText} title="No prescriptions yet" description="Prescriptions issued to you will appear here." />
        ) : (
          prescriptions.map((prescription) => (
            <article key={prescription._id.toString()} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <h3 className="font-bold text-slate-800">{prescription.diagnosis}</h3>
              <p className="text-sm text-slate-400">
                {doctorById.get(prescription.doctorId)?.name || "Doctor"} · {formatDate(prescription.createdAt)}
              </p>
              <ul className="mt-3 space-y-1 text-sm text-slate-600">
                {(prescription.medications || []).map((med, i) => (
                  <li key={i}>
                    <span className="font-medium text-slate-800">{med.name}</span>
                    {med.dosage ? ` — ${med.dosage}` : ""}
                    {med.frequency ? ` · ${med.frequency}` : ""}
                    {med.duration ? ` · ${med.duration}` : ""}
                  </li>
                ))}
              </ul>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
