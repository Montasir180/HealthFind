import { CreditCard } from "lucide-react";

import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import EmptyState from "@/components/dashboard/EmptyState";

export const instant = false;

export default async function AdminTransactionsPage() {
  await requireRole(["admin"]);
  const db = await getDatabase();
  const count = await db.collection("transactions").countDocuments({}).catch(() => 0);
  const unpaid = await db.collection("appointments").countDocuments({ paymentStatus: "unpaid" });
  const paid = await db.collection("appointments").countDocuments({ paymentStatus: "paid" });

  return (
    <div className="w-full max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Transactions</h1>
        <p className="mt-1 text-sm text-slate-400">Platform payment records.</p>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-800">
        <p className="flex items-center gap-2 font-bold"><CreditCard size={18} /> Stripe Checkout is enabled</p>
        <p className="mt-1">
          Stripe-confirmed payments are stored on their appointments ({paid} paid, {unpaid} unpaid). No separate
          transaction ledger, commission, or payout amounts are created or calculated.
        </p>
      </div>

      {count === 0 ? (
        <EmptyState icon={CreditCard} title="No transaction ledger entries" description={`${paid} Stripe-paid appointment(s) are recorded on appointment records.`} />
      ) : (
        <p className="text-sm text-slate-500">{count} transaction record(s) exist in the database.</p>
      )}
    </div>
  );
}
