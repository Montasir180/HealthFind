"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, UserPlus, ToggleLeft, ToggleRight } from "lucide-react";

export default function ClinicDoctorsManager({ associations, availableDoctors }) {
  const router = useRouter();
  const [doctorId, setDoctorId] = useState("");
  const [busy, setBusy] = useState(false);

  const unassociated = availableDoctors.filter(
    (d) => !associations.some((a) => a.doctor.userId === d.userId)
  );

  async function addDoctor(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch("/api/clinic/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doctorId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to add doctor");
      toast.success("Doctor added to clinic");
      setDoctorId("");
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function toggle(entry) {
    try {
      const response = await fetch(`/api/clinic/doctors/${entry.associationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !entry.isActive }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to update doctor");
      toast.success(data.message);
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <div className="space-y-6">
      {unassociated.length > 0 && (
        <form onSubmit={addDoctor} className="flex flex-wrap gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
          <select
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            required
            className="min-w-56 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-[#123EAD]"
          >
            <option value="">Select an approved doctor</option>
            {unassociated.map((d) => (
              <option key={d.userId} value={d.userId}>
                {d.name}{d.specialization ? ` — ${d.specialization}` : ""}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={busy || !doctorId}
            className="inline-flex items-center gap-2 rounded-xl bg-[#123EAD] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#102A56] disabled:opacity-60"
          >
            {busy ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
            Add Doctor
          </button>
        </form>
      )}

      {associations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
          <p className="font-bold text-slate-700">No doctors associated yet</p>
          <p className="mt-2 text-sm text-slate-400">Add approved doctors to start seeing their appointments and availability here.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3 font-semibold">Doctor</th>
                <th className="px-5 py-3 font-semibold">Specialization</th>
                <th className="px-5 py-3 font-semibold">Workplace</th>
                <th className="px-5 py-3 font-semibold">Association</th>
                <th className="px-5 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {associations.map((entry) => (
                <tr key={entry.associationId} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="px-5 py-4">
                    <span className="font-medium text-slate-800">{entry.doctor.name}</span>
                    <a href={`/doctors/${entry.doctor.userId}`} className="block text-xs text-blue-600 hover:underline">View profile</a>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{entry.doctor.specialization || "—"}</td>
                  <td className="px-5 py-4 text-slate-600">{entry.doctor.hospitalName || "—"}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${entry.isActive ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-slate-100 text-slate-500 ring-slate-200"}`}>
                      {entry.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <button onClick={() => toggle(entry)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900">
                      {entry.isActive ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                      {entry.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
