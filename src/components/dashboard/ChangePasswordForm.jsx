"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, KeyRound } from "lucide-react";

import { authClient } from "@/lib/auth-client";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-[#123EAD] focus:ring-2 focus:ring-blue-100";
const labelClass = "block text-sm font-semibold text-slate-700 mb-2";

export default function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const { error } = await authClient.changePassword({ currentPassword, newPassword });
      if (error) throw new Error(error.message || "Failed to change password");
      toast.success("Password changed");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
      <div>
        <label htmlFor="currentPassword" className={labelClass}>Current password</label>
        <input
          id="currentPassword"
          type="password"
          required
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className={inputClass}
          autoComplete="current-password"
        />
      </div>
      <div>
        <label htmlFor="newPassword" className={labelClass}>New password</label>
        <input
          id="newPassword"
          type="password"
          required
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className={inputClass}
          autoComplete="new-password"
          placeholder="Minimum 8 characters"
        />
      </div>
      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-[#123EAD] px-6 py-3 text-sm font-semibold text-white hover:bg-[#102A56] disabled:opacity-60"
      >
        {saving ? <Loader2 size={17} className="animate-spin" /> : <KeyRound size={17} />}
        {saving ? "Changing..." : "Change Password"}
      </button>
    </form>
  );
}
