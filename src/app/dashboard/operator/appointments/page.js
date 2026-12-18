import { Suspense } from "react";
import { CalendarDays } from "lucide-react";

import { requireRole } from "@/lib/auth-guard";
import { listAppointments, APPOINTMENT_STATUSES, getClinicDoctorIds } from "@/lib/appointments";
import { getDatabase } from "@/lib/db";
import AppointmentTable from "@/components/dashboard/AppointmentTable";
import EmptyState from "@/components/dashboard/EmptyState";
import PaginationLinks from "@/components/dashboard/PaginationLinks";

export const instant = false;

const inputClass =
  "rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-[#123EAD]";

async function AppointmentsInner({ searchParams }) {
  const session = await requireRole(["operator"]);
  const params = await searchParams;
  const isDoctor = session.user.operatorType === "doctor";
  const page = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);

  let clinicDoctors = null;
  if (!isDoctor) {
    const db = await getDatabase();
    const doctorIds = await getClinicDoctorIds(session.user.id);
    clinicDoctors = doctorIds.length
      ? await db
          .collection("doctors")
          .find({ userId: { $in: doctorIds } }, { projection: { userId: 1, name: 1 } })
          .toArray()
      : [];
  }

  const { appointments, total, totalPages } = await listAppointments({
    user: session.user,
    status: params.status || "",
    date: params.date || "",
    q: params.q || "",
    doctorId: params.doctorId || "",
    page,
    limit: 10,
  });

  const buildHref = (p) => {
    const query = new URLSearchParams();
    if (params.q) query.set("q", params.q);
    if (params.status) query.set("status", params.status);
    if (params.date) query.set("date", params.date);
    if (params.doctorId) query.set("doctorId", params.doctorId);
    query.set("page", String(p));
    return `/dashboard/operator/appointments?${query.toString()}`;
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">
          {isDoctor ? "Appointment Requests" : "Clinic Appointments"}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {isDoctor
            ? "Accept, reject or complete appointments assigned to you."
            : "Appointments for doctors associated with your clinic."}{" "}
          {total} total.
        </p>
      </div>

      <form method="get" className="flex flex-wrap gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <input name="q" defaultValue={params.q || ""} placeholder="Search patient..." className={`${inputClass} min-w-52 flex-1`} />
        <select name="status" defaultValue={params.status || ""} className={inputClass}>
          <option value="">All statuses</option>
          {APPOINTMENT_STATUSES.map((s) => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
        {!isDoctor && clinicDoctors && (
          <select name="doctorId" defaultValue={params.doctorId || ""} className={inputClass}>
            <option value="">All doctors</option>
            {clinicDoctors.map((d) => (
              <option key={d.userId} value={d.userId}>{d.name}</option>
            ))}
          </select>
        )}
        <input type="date" name="date" defaultValue={params.date || ""} className={inputClass} />
        <button type="submit" className="rounded-xl bg-[#123EAD] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#102A56]">
          Filter
        </button>
        <a href="/dashboard/operator/appointments" className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
          Reset
        </a>
      </form>

      {appointments.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No appointments found"
          description={isDoctor ? "New booking requests will appear here." : "Appointments for your clinic doctors will appear here."}
        />
      ) : (
        <>
          <AppointmentTable
            appointments={appointments}
            actor={isDoctor ? "doctor" : null}
            showPatient
            showDoctor
          />
          <PaginationLinks page={page} totalPages={totalPages} buildHref={buildHref} />
        </>
      )}
    </div>
  );
}

export default function OperatorAppointmentsPage({ searchParams }) {
  return (
    <Suspense fallback={<div className="px-6 py-10 text-sm text-slate-400">Loading appointments...</div>}>
      <AppointmentsInner searchParams={searchParams} />
    </Suspense>
  );
}
