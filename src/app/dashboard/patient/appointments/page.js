import { Suspense } from "react";
import { CalendarDays } from "lucide-react";

import { requireRole } from "@/lib/auth-guard";
import { listAppointments, APPOINTMENT_STATUSES } from "@/lib/appointments";
import AppointmentTable from "@/components/dashboard/AppointmentTable";
import CheckoutReturnStatus from "@/components/dashboard/CheckoutReturnStatus";
import EmptyState from "@/components/dashboard/EmptyState";
import PaginationLinks from "@/components/dashboard/PaginationLinks";
import ReviewForm from "@/components/dashboard/ReviewForm";
import { getDatabase } from "@/lib/db";

export const instant = false;

const inputClass =
  "rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-[#123EAD]";

async function AppointmentsInner({ searchParams }) {
  const session = await requireRole(["patient"]);
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);

  const { appointments, total, totalPages } = await listAppointments({
    user: session.user,
    status: params.status || "",
    date: params.date || "",
    q: params.q || "",
    page,
    limit: 10,
  });

  const db = await getDatabase();
  const completedRows = await db
    .collection("appointments")
    .aggregate([
      { $match: { patientId: session.user.id, status: { $in: ["finished", "completed"] } } },
      { $group: { _id: "$doctorId" } },
    ])
    .toArray();
  const completedDoctorIds = completedRows.map((r) => r._id).filter(Boolean);
  const doctorDocs = completedDoctorIds.length
    ? await db.collection("doctors").find({ userId: { $in: completedDoctorIds } }, { projection: { userId: 1, name: 1 } }).toArray()
    : [];
  const doctorNameById = new Map(doctorDocs.map((d) => [d.userId, d.name]));
  const reviewDoctors = completedDoctorIds.map((id) => ({
    doctorId: id,
    doctorName: doctorNameById.get(id) || "Doctor",
  }));

  const buildHref = (p) => {
    const query = new URLSearchParams();
    if (params.q) query.set("q", params.q);
    if (params.status) query.set("status", params.status);
    if (params.date) query.set("date", params.date);
    query.set("page", String(p));
    return `/dashboard/patient/appointments?${query.toString()}`;
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 py-6 space-y-6">
      <CheckoutReturnStatus checkout={params.checkout} sessionId={params.session_id} />
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">My Appointments</h1>
        <p className="mt-1 text-sm text-slate-400">Search, filter and manage your appointments. {total} total.</p>
      </div>

      <form method="get" className="flex flex-wrap gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <input name="q" defaultValue={params.q || ""} placeholder="Search doctor..." className={`${inputClass} min-w-52 flex-1`} />
        <select name="status" defaultValue={params.status || ""} className={inputClass}>
          <option value="">All statuses</option>
          {APPOINTMENT_STATUSES.map((s) => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
        <input type="date" name="date" defaultValue={params.date || ""} className={inputClass} />
        <button type="submit" className="rounded-xl bg-[#123EAD] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#102A56]">
          Filter
        </button>
        <a href="/dashboard/patient/appointments" className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
          Reset
        </a>
      </form>

      {appointments.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No appointments found"
          description="Try adjusting your filters, or book a new appointment with a doctor."
          actionHref="/doctors"
          actionLabel="Find a Doctor"
        />
      ) : (
        <>
          <AppointmentTable appointments={appointments} actor="patient" />
          <PaginationLinks page={page} totalPages={totalPages} buildHref={buildHref} />
          <ReviewForm doctors={reviewDoctors} />
        </>
      )}
    </div>
  );
}

export default function PatientAppointmentsPage({ searchParams }) {
  return (
    <Suspense fallback={<div className="px-6 py-10 text-sm text-slate-400">Loading appointments...</div>}>
      <AppointmentsInner searchParams={searchParams} />
    </Suspense>
  );
}
