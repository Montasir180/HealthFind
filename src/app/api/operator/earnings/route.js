import { connection } from "next/server";

import { requireApiRole, jsonOk, jsonError } from "@/lib/api";
import { getDatabase } from "@/lib/db";

export async function GET() {
  await connection();
  const { user, response } = await requireApiRole(["operator"]);
  if (response) return response;
  if (user.operatorType !== "doctor") return jsonError("Forbidden", 403);

  try {
    const db = await getDatabase();
    const appointments = db.collection("appointments");
    const filter = { doctorId: user.id };
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [completedCount, completedThisMonth, pendingPaymentCount, paidAppointmentCount, transactionCount] =
      await Promise.all([
        appointments.countDocuments({ ...filter, status: { $in: ["finished", "completed"] } }),
        appointments.countDocuments({
          ...filter,
          status: { $in: ["finished", "completed"] },
          appointmentDate: { $gte: monthStart },
        }),
        appointments.countDocuments({
          ...filter,
          status: "confirmed",
          paymentStatus: "unpaid",
        }),
        appointments.countDocuments({ ...filter, paymentStatus: "paid" }),
        db.collection("transactions").countDocuments({ doctorId: user.id }).catch(() => 0),
      ]);

    return jsonOk({
      paymentsEnabled: true,
      completedConsultations: completedCount,
      completedThisMonth,
      awaitingPatientPayment: pendingPaymentCount,
      paidAppointments: paidAppointmentCount,
      transactions: transactionCount,
      totalEarnings: null,
      monthlyEarnings: null,
    });
  } catch (error) {
    console.error("Earnings GET error:", error);
    return jsonError("Failed to load earnings", 500);
  }
}
