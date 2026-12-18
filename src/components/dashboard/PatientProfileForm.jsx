"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-[#123EAD] focus:ring-2 focus:ring-blue-100";
const labelClass = "block text-sm font-semibold text-slate-700 mb-2";

export default function PatientProfileForm({ initial }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: initial.name || "",
    phone: initial.phone || "",
    dateOfBirth: initial.dateOfBirth || "",
    gender: initial.gender || "",
    address: initial.address || "",
    emergencyContact: initial.emergencyContact || "",
  });

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch("/api/patient/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to update profile");
      toast.success("Profile updated");
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
        Signed in as <span className="font-semibold text-slate-800">{initial.email}</span>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={labelClass}>Full name</label>
          <input id="name" value={form.name} onChange={(e) => update("name", e.target.value)} className={inputClass} required />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>Phone number</label>
          <input id="phone" value={form.phone} onChange={(e) => update("phone", e.target.value)} className={inputClass} placeholder="+880 1XXXXXXXXX" />
        </div>
        <div>
          <label htmlFor="dateOfBirth" className={labelClass}>Date of birth</label>
          <input id="dateOfBirth" type="date" value={form.dateOfBirth} onChange={(e) => update("dateOfBirth", e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="gender" className={labelClass}>Gender</label>
          <select id="gender" value={form.gender} onChange={(e) => update("gender", e.target.value)} className={inputClass}>
            <option value="">Select gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
            <option value="Prefer not to say">Prefer not to say</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="address" className={labelClass}>Address</label>
        <textarea id="address" rows={2} value={form.address} onChange={(e) => update("address", e.target.value)} className={inputClass} />
      </div>

      <div>
        <label htmlFor="emergencyContact" className={labelClass}>Emergency contact</label>
        <input id="emergencyContact" value={form.emergencyContact} onChange={(e) => update("emergencyContact", e.target.value)} className={inputClass} placeholder="Name and phone number" />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-[#123EAD] px-6 py-3 text-sm font-semibold text-white hover:bg-[#102A56] disabled:opacity-60"
      >
        {saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
        {saving ? "Saving..." : "Save Profile"}
      </button>
    </form>
  );
}
