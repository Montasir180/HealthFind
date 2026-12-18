import { redirect } from "next/navigation";
import { CreditCard, CheckCircle2, Clock, CalendarDays } from "lucide-react";

import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import StatCard from "@/components/dashboard/StatCard";

export const instant = false;

export default async function DoctorEarningsPage() {
  const session = await requireRole(["operator"]);
  if (session.user.operatorType !== "doctor") {
    redirect("/dashboard/operator/appointments");
  }

  const db = await getDatabase();
  const appointments = db.collection("appointments");
  const filter = { doctorId: session.user.id };
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [completed, completedThisMonth, pendingPayments] = await Promise.all([
    appointments.countDocuments({ ...filter, status: "completed" }),
    appointments.countDocuments({ ...filter, status: "completed", appointmentDate: { $gte: monthStart } }),
    appointments.countDocuments({ ...filter, status: "completed", paymentStatus: { $ne: "paid" } }),
  ]);

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Earnings</h1>
        <p className="mt-1 text-sm text-slate-400">Consultation activity from your appointments.</p>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-800">
        <p className="flex items-center gap-2 font-bold"><CreditCard size={18} /> Payments are not enabled yet</p>
        <p className="mt-1">
          HealthFind has not launched online payments (SSLCommerz integration is planned last). No earnings or
          transactions are shown because no payment records exist — the counts below are completed consultations,
          not money received.
        </p>
      </div>

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCard title="Completed Consultations" value={String(completed)} description="All time" icon={CheckCircle2} color="green" />
        <StatCard title="Completed This Month" value={String(completedThisMonth)} description="Current month" icon={CalendarDays} color="blue" />
        <StatCard title="Awaiting Payment" value={String(pendingPayments)} description="Completed but unpaid (offline)" icon={Clock} color="orange" />
      </section>
    </div>
  );
}
