import { CreditCard } from "lucide-react";

import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import EmptyState from "@/components/dashboard/EmptyState";

export const instant = false;

export default async function AdminTransactionsPage() {
  await requireRole(["admin"]);
  const db = await getDatabase();
  const count = await db.collection("transactions").countDocuments({}).catch(() => 0);
  const unpaid = await db.collection("appointments").countDocuments({ paymentStatus: { $ne: "paid" } }).catch(() => 0);

  return (
    <div className="w-full max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Transactions</h1>
        <p className="mt-1 text-sm text-slate-400">Platform payment records.</p>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-800">
        <p className="flex items-center gap-2 font-bold"><CreditCard size={18} /> Online payments are not enabled yet</p>
        <p className="mt-1">
          The SSLCommerz integration is planned as the final phase. Until it launches there are no transactions or
          platform revenue to display — figures are never fabricated here. Appointments currently use offline
          payment status ({unpaid} unpaid appointment{unpaid === 1 ? "" : "s"}, {count} transaction record{count === 1 ? "" : "s"} in database).
        </p>
      </div>

      {count === 0 ? (
        <EmptyState icon={CreditCard} title="No transactions yet" description="Transactions will appear here after payment integration launches." />
      ) : (
        <p className="text-sm text-slate-500">{count} transaction record(s) exist in the database.</p>
      )}
    </div>
  );
}
