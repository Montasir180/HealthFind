import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth-guard";

// Alias: doctor dashboard lives at the existing operator route.
export const instant = false;

export default async function DoctorDashboardAliasPage() {
  await requireRole(["operator"]);
  redirect("/dashboard/operator");
}
