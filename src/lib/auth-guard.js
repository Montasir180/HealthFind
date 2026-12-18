import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

export async function requireRole(allowedRoles) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  if (!allowedRoles.includes(session.user.role)) {
    redirect("/unauthorized");
  }

  if (
    session.user.role === "operator" &&
    session.user.operatorStatus !== "approved"
  ) {
    redirect("/registration-pending");
  }

  return session;
}