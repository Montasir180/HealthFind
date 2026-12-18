import { connection } from "next/server";

import { requireApiRole, jsonOk, jsonError } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import { appointmentsByMonth, appointmentsByStatus } from "@/lib/analytics";

export async function GET() {
  await connection();
  const { response } = await requireApiRole(["admin"]);
  if (response) return response;

  try {
    const db = await getDatabase();
    const users = db.collection("user");

    const [byRole, pendingDoctors, pendingClinics, totalAppointments, completed, cancelled, apptByMonth, apptByStatus] =
      await Promise.all([
        users.aggregate([{ $group: { _id: "$role", value: { $sum: 1 } } }]).toArray(),
        db.collection("doctors").countDocuments({ verificationStatus: "pending" }),
        db.collection("clinics").countDocuments({ verificationStatus: "pending" }),
        db.collection("appointments").countDocuments({}),
        db.collection("appointments").countDocuments({ status: { $in: ["finished", "completed"] } }),
        db.collection("appointments").countDocuments({ status: "cancelled" }),
        appointmentsByMonth({}, 6),
        appointmentsByStatus({}),
      ]);

    const roleCounts = { patient: 0, operator: 0, admin: 0 };
    for (const row of byRole) {
      if (row._id in roleCounts) roleCounts[row._id] = row.value;
    }

    const [doctorCount, clinicCount] = await Promise.all([
      db.collection("doctors").countDocuments({}),
      db.collection("clinics").countDocuments({}),
    ]);

    return jsonOk({
      counts: {
        ...roleCounts,
        doctors: doctorCount,
        clinics: clinicCount,
        pendingDoctors,
        pendingClinics,
        totalAppointments,
        completedAppointments: completed,
        cancelledAppointments: cancelled,
      },
      appointmentsByMonth: apptByMonth,
      appointmentsByStatus: apptByStatus,
      paymentsEnabled: true,
    });
  } catch (error) {
    console.error("Admin analytics error:", error);
    return jsonError("Failed to load analytics", 500);
  }
}
