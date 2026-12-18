import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { getDashboardPath } from "@/lib/dashboard";

// Session-dependent redirect: cannot be prerendered into the static shell.
export const instant = false;

export default async function DashboardRedirectPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  redirect(getDashboardPath(session.user.role));
}