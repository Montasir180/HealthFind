import { CreditCard, ShieldCheck, ScrollText } from "lucide-react";

import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import ChangePasswordForm from "@/components/dashboard/ChangePasswordForm";
import EmptyState from "@/components/dashboard/EmptyState";

export const instant = false;

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default async function AdminSettingsPage() {
  const session = await requireRole(["admin"]);
  const db = await getDatabase();

  const [auditLogs, departmentCount, transactionCount] = await Promise.all([
    db.collection("auditLogs").find({}).sort({ createdAt: -1 }).limit(20).toArray(),
    db.collection("departments").countDocuments({}),
    db.collection("transactions").countDocuments({}).catch(() => 0),
  ]);

  return (
    <div className="w-full max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Settings</h1>
        <p className="mt-1 text-sm text-slate-400">Platform configuration and security.</p>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 font-bold text-[#102A56]"><ShieldCheck size={18} /> Account</h2>
        <p className="mt-1 text-sm text-slate-400">Signed in as {session.user.email} (admin)</p>
        <div className="mt-5">
          <ChangePasswordForm />
        </div>
      </div>

      <div className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <CreditCard size={20} />
        </div>
        <div>
          <h2 className="font-bold text-[#102A56]">Payments</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Online payments are not enabled. SSLCommerz integration is scheduled as the final phase after all
            dashboards are complete. Transaction records in database: {transactionCount}. Platform departments: {departmentCount}.
          </p>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-[#102A56]"><ScrollText size={19} /> Recent Audit Trail</h2>
        <p className="text-sm text-slate-400">Sensitive admin actions (verifications, account changes, deletions) are recorded here.</p>
        {auditLogs.length === 0 ? (
          <EmptyState icon={ScrollText} title="No audit events yet" description="Verification decisions and other sensitive admin actions will be recorded here." />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3 font-semibold">Action</th>
                  <th className="px-5 py-3 font-semibold">Actor</th>
                  <th className="px-5 py-3 font-semibold">Target</th>
                  <th className="px-5 py-3 font-semibold">When</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log._id.toString()} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                    <td className="px-5 py-3 font-medium text-slate-800">{log.action}</td>
                    <td className="px-5 py-3 capitalize text-slate-600">{log.actorRole || "—"}</td>
                    <td className="px-5 py-3 text-slate-600">{log.targetType || "—"}</td>
                    <td className="px-5 py-3 text-slate-600">{formatDate(log.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
