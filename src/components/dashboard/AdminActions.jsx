"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

async function patchJson(url, body) {
  const response = await fetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

export function AdminUserToggle({ user, currentUserId }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const disabled = user.accountStatus === "disabled";
  const cannotToggle = String(user._id) === String(currentUserId) || user.role === "admin";

  if (cannotToggle) return <span className="text-xs text-slate-400">—</span>;

  async function toggle() {
    setBusy(true);
    try {
      const data = await patchJson(`/api/admin/users/${user._id}`, {
        accountStatus: disabled ? "active" : "disabled",
      });
      toast.success(data.message || "User updated");
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      disabled={busy}
      onClick={toggle}
      className={`rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-50 ${disabled ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" : "bg-red-50 text-red-600 hover:bg-red-100"}`}
    >
      {busy ? "..." : disabled ? "Activate" : "Disable"}
    </button>
  );
}

export function VerificationActions({ application }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");

  async function decide(decision) {
    if (decision !== "approved" && !window.confirm(`Are you sure you want to ${decision} this ${application.type}?`)) {
      return;
    }
    setBusy(decision);
    try {
      const data = await patchJson(`/api/admin/verifications/${application._id}`, {
        type: application.type,
        decision,
      });
      toast.success(data.message || "Verification updated");
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy("");
    }
  }

  const btn = "rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-50";
  return (
    <div className="flex flex-wrap gap-2">
      <button disabled={busy !== ""} onClick={() => decide("approved")} className={`${btn} bg-[#123EAD] text-white hover:bg-[#102A56]`}>
        {busy === "approved" ? "..." : "Approve"}
      </button>
      <button disabled={busy !== ""} onClick={() => decide("rejected")} className={`${btn} bg-red-50 text-red-600 hover:bg-red-100`}>
        {busy === "rejected" ? "..." : "Reject"}
      </button>
      {application.verificationStatus === "approved" && (
        <button disabled={busy !== ""} onClick={() => decide("suspended")} className={`${btn} border border-slate-200 text-slate-600 hover:bg-slate-50`}>
          {busy === "suspended" ? "..." : "Suspend"}
        </button>
      )}
    </div>
  );
}

export function ReviewActions({ review }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    try {
      const data = await patchJson(`/api/admin/reviews/${review._id}`, {
        isActive: review.isActive === false,
      });
      toast.success(data.message || "Review updated");
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm("Delete this review permanently?")) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/reviews/${review._id}`, { method: "DELETE" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Failed to delete review");
      toast.success("Review deleted");
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button disabled={busy} onClick={toggle} className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50">
        {review.isActive === false ? "Show" : "Hide"}
      </button>
      <button disabled={busy} onClick={remove} className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50">
        <Trash2 size={13} /> Delete
      </button>
    </div>
  );
}
