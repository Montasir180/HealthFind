import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth-guard";

// Alias: clinic dashboard lives at the existing operator route.
export const instant = false;

export default async function ClinicDashboardAliasPage() {
  await requireRole(["operator"]);
  redirect("/dashboard/operator");
}
