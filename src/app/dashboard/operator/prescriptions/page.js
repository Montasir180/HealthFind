import { redirect } from "next/navigation";
import { FileText } from "lucide-react";

import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import { enrichAppointments, serializeAppointment } from "@/lib/appointments";
import EmptyState from "@/components/dashboard/EmptyState";
import PrescriptionForm from "@/components/dashboard/PrescriptionForm";

export const instant = false;

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default async function DoctorPrescriptionsPage() {
  const session = await requireRole(["operator"]);
  if (session.user.operatorType !== "doctor") {
    redirect("/dashboard/operator/appointments");
  }

  const db = await getDatabase();
  const [appointmentsRaw, prescriptions] = await Promise.all([
    db
      .collection("appointments")
      .find({ doctorId: session.user.id, status: { $in: ["confirmed", "finished", "completed"] } })
      .sort({ appointmentDate: -1 })
      .limit(100)
      .toArray(),
    db.collection("prescriptions").find({ doctorId: session.user.id }).sort({ createdAt: -1 }).limit(50).toArray(),
  ]);

  const patientIds = [
    ...new Set([
      ...appointmentsRaw.map((a) => String(a.patientId)),
      ...prescriptions.map((p) => String(p.patientId)),
    ]),
  ];
  const patients = patientIds.length
    ? await db
        .collection("user")
        .find({ _id: { $in: [...patientIds, ...appointmentsRaw.map((a) => a.patientId)] } }, { projection: { _id: 1, name: 1 } })
        .toArray()
    : [];

  const appointments = (await enrichAppointments(appointmentsRaw)).map(serializeAppointment);
  const nameById = new Map(patients.map((u) => [String(u._id), u.name]));

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Prescriptions</h1>
        <p className="mt-1 text-sm text-slate-400">Issue prescriptions for your appointment patients.</p>
      </div>

      <PrescriptionForm appointments={appointments} />

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#102A56]">Previous Prescriptions</h2>
        {prescriptions.length === 0 ? (
          <EmptyState icon={FileText} title="No prescriptions yet" description="Prescriptions you issue will be listed here." />
        ) : (
          prescriptions.map((prescription) => (
            <article key={prescription._id.toString()} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-800">{nameById.get(String(prescription.patientId)) || "Patient"}</h3>
                  <p className="text-sm text-slate-400">{formatDate(prescription.createdAt)}</p>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{prescription.diagnosis}</span>
              </div>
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
