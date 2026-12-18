import { connection } from "next/server";

import { requireApiRole, jsonOk, jsonError } from "@/lib/api";
import { getDatabase } from "@/lib/db";

export async function GET() {
  await connection();
  const { response } = await requireApiRole(["admin"]);
  if (response) return response;

  try {
    const db = await getDatabase();
    const count = await db.collection("transactions").countDocuments({}).catch(() => 0);
    const paidAppointments = await db.collection("appointments").countDocuments({ paymentStatus: "paid" });
    return jsonOk({
      paymentsEnabled: true,
      paidAppointments,
      transactionCount: count,
      transactions: [],
    });
  } catch (error) {
    console.error("Admin transactions error:", error);
    return jsonError("Failed to load transactions", 500);
  }
}
