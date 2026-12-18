import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import DashboardShell from "@/components/dashboard/DashboardShell";

// Session-dependent layout: cannot be prerendered into the static shell.
export const instant = false;

export default async function DashboardLayout({ children }) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.accountStatus === "disabled") {
    redirect("/sign-in");
  }

  const user = {
    name: session.user.name,
    email: session.user.email,
  };

  return (
    <DashboardShell
      user={user}
      role={session.user.role}
      operatorType={session.user.operatorType}
    >
      {children}
    </DashboardShell>
  );
}
