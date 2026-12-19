import { requireRole } from "@/lib/auth-guard";
import AdminTransactionsTable from "@/components/dashboard/AdminTransactionsTable";

export const instant = false;

export default async function AdminTransactionsPage() {
  await requireRole(["admin"]);

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 lg:px-10 xl:px-14">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Transactions</h1>
        <p className="mt-1 text-sm text-slate-400">
          Verified Stripe payments from HealthFind appointments.
        </p>
      </div>
      <AdminTransactionsTable />
    </div>
  );
}
