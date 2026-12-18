import { Suspense } from "react";
import { Users } from "lucide-react";

import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import EmptyState from "@/components/dashboard/EmptyState";
import StatusBadge from "@/components/dashboard/StatusBadge";
import PaginationLinks from "@/components/dashboard/PaginationLinks";
import { AdminUserToggle } from "@/components/dashboard/AdminActions";

export const instant = false;

const inputClass =
  "rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-[#123EAD]";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

async function UsersInner({ searchParams }) {
  const session = await requireRole(["admin"]);
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);
  const limit = 15;

  const db = await getDatabase();
  const filter = {};
  if (params.role && ["patient", "operator", "admin"].includes(params.role)) filter.role = params.role;
  if (params.operatorType && ["doctor", "clinic"].includes(params.operatorType)) {
    filter.operatorType = params.operatorType;
  }
  if (params.q?.trim()) {
    const regex = { $regex: params.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const [users, total] = await Promise.all([
    db
      .collection("user")
      .find(filter, { projection: { name: 1, email: 1, role: 1, operatorType: 1, operatorStatus: 1, accountStatus: 1, createdAt: 1 } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    db.collection("user").countDocuments(filter),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const buildHref = (p) => {
    const query = new URLSearchParams();
    if (params.q) query.set("q", params.q);
    if (params.role) query.set("role", params.role);
    if (params.operatorType) query.set("operatorType", params.operatorType);
    query.set("page", String(p));
    return `/dashboard/admin/users?${query.toString()}`;
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Users</h1>
        <p className="mt-1 text-sm text-slate-400">All platform accounts. {total} found.</p>
      </div>

      <form method="get" className="flex flex-wrap gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <input name="q" defaultValue={params.q || ""} placeholder="Search name or email..." className={`${inputClass} min-w-52 flex-1`} />
        <select name="role" defaultValue={params.role || ""} className={inputClass}>
          <option value="">All roles</option>
          <option value="patient">Patient</option>
          <option value="operator">Operator</option>
          <option value="admin">Admin</option>
        </select>
        <select name="operatorType" defaultValue={params.operatorType || ""} className={inputClass}>
          <option value="">All operator types</option>
          <option value="doctor">Doctor</option>
          <option value="clinic">Clinic</option>
        </select>
        <button type="submit" className="rounded-xl bg-[#123EAD] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#102A56]">
          Filter
        </button>
        <a href="/dashboard/admin/users" className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
          Reset
        </a>
      </form>

      {users.length === 0 ? (
        <EmptyState icon={Users} title="No users found" description="Try adjusting your filters." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Operator Status</th>
                  <th className="px-5 py-3 font-semibold">Account</th>
                  <th className="px-5 py-3 font-semibold">Joined</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id.toString()} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                    <td className="px-5 py-4">
                      <span className="font-medium text-slate-800">{user.name}</span>
                      <span className="block text-xs text-slate-400">{user.email}</span>
                    </td>
                    <td className="px-5 py-4 capitalize text-slate-600">
                      {user.role}
                      {user.operatorType && user.operatorType !== "none" ? ` · ${user.operatorType}` : ""}
                    </td>
                    <td className="px-5 py-4">
                      {user.role === "operator" ? <StatusBadge status={user.operatorStatus} /> : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={user.accountStatus === "disabled" ? "disabled" : "active"} />
                    </td>
                    <td className="px-5 py-4 text-slate-600">{formatDate(user.createdAt)}</td>
                    <td className="px-5 py-4">
                      <AdminUserToggle
                        user={{ _id: user._id.toString(), role: user.role, accountStatus: user.accountStatus }}
                        currentUserId={session.user.id}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginationLinks page={page} totalPages={totalPages} buildHref={buildHref} />
        </>
      )}
    </div>
  );
}

export default function AdminUsersPage({ searchParams }) {
  return (
    <Suspense fallback={<div className="px-6 py-10 text-sm text-slate-400">Loading users...</div>}>
      <UsersInner searchParams={searchParams} />
    </Suspense>
  );
}
