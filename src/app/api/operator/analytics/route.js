import { connection } from "next/server";

import { requireApiRole, jsonOk, jsonError } from "@/lib/api";
import { appointmentScopeFilter } from "@/lib/appointments";
import { appointmentsByMonth, appointmentsByStatus, patientsByMonth } from "@/lib/analytics";

export async function GET() {
  await connection();
  const { user, response } = await requireApiRole(["operator"]);
  if (response) return response;

  try {
    const filter = await appointmentScopeFilter(user);
    if (!filter) return jsonError("Forbidden", 403);

    const [byMonth, byStatus, patients] = await Promise.all([
      appointmentsByMonth(filter, 6),
      appointmentsByStatus(filter),
      patientsByMonth(filter, 6),
    ]);

    return jsonOk({ appointmentsByMonth: byMonth, appointmentsByStatus: byStatus, patientsByMonth: patients });
  } catch (error) {
    console.error("Operator analytics error:", error);
    return jsonError("Failed to load analytics", 500);
  }
}
