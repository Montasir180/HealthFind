import { getDatabase } from "@/lib/db";
import { APPOINTMENT_STATUSES } from "@/lib/appointments";

function monthKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

function lastMonths(count) {
  const months = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ key: monthKey(d), label: d.toLocaleDateString("en-US", { month: "short" }) });
  }
  return months;
}

/** Appointments per month for the last N months, zero-filled. */
export async function appointmentsByMonth(filter, months = 6) {
  const db = await getDatabase();
  const start = new Date();
  start.setMonth(start.getMonth() - (months - 1));
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  const rows = await db
    .collection("appointments")
    .aggregate([
      { $match: { ...filter, appointmentDate: { $gte: start } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$appointmentDate" } },
          value: { $sum: 1 },
        },
      },
    ])
    .toArray();

  const byKey = new Map(rows.map((r) => [r._id, r.value]));
  return lastMonths(months).map((m) => ({ label: m.label, value: byKey.get(m.key) || 0 }));
}

/** Appointment counts grouped by status (all known statuses, zero-filled). */
export async function appointmentsByStatus(filter) {
  const db = await getDatabase();
  const rows = await db
    .collection("appointments")
    .aggregate([{ $match: filter }, { $group: { _id: "$status", value: { $sum: 1 } } }])
    .toArray();
  const byStatus = new Map(rows.map((r) => [r._id, r.value]));
  return APPOINTMENT_STATUSES.map((status) => ({
    label: status.charAt(0).toUpperCase() + status.slice(1),
    value: byStatus.get(status) || 0,
  }));
}

/** Distinct patients per month for the last N months, zero-filled. */
export async function patientsByMonth(filter, months = 6) {
  const db = await getDatabase();
  const start = new Date();
  start.setMonth(start.getMonth() - (months - 1));
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  const rows = await db
    .collection("appointments")
    .aggregate([
      { $match: { ...filter, appointmentDate: { $gte: start } } },
      {
        $group: {
          _id: { month: { $dateToString: { format: "%Y-%m", date: "$appointmentDate" } }, patientId: "$patientId" },
        },
      },
      { $group: { _id: "$_id.month", value: { $sum: 1 } } },
    ])
    .toArray();

  const byKey = new Map(rows.map((r) => [r._id, r.value]));
  return lastMonths(months).map((m) => ({ label: m.label, value: byKey.get(m.key) || 0 }));
}
