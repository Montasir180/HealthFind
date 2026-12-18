"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const ACTIONS = {
  patient: {
    pending: [{ status: "cancelled", label: "Cancel", className: "bg-red-50 text-red-600 hover:bg-red-100" }],
    confirmed: [{ status: "cancelled", label: "Cancel", className: "bg-red-50 text-red-600 hover:bg-red-100" }],
  },
  doctor: {
    pending: [
      { status: "confirmed", label: "Accept", className: "bg-[#123EAD] text-white hover:bg-[#102A56]" },
      { status: "rejected", label: "Reject", className: "bg-red-50 text-red-600 hover:bg-red-100" },
    ],
    confirmed: [
      { status: "completed", label: "Mark Completed", className: "bg-emerald-600 text-white hover:bg-emerald-700" },
      { status: "cancelled", label: "Cancel", className: "bg-red-50 text-red-600 hover:bg-red-100" },
    ],
  },
};

export default function AppointmentActions({ appointment, actor }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const actions = ACTIONS[actor]?.[appointment.status] || [];

  if (!actions.length) return null;

  async function handle(status) {
    setBusy(true);
    try {
      const response = await fetch(`/api/appointments/${appointment._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to update appointment");
      toast.success(data.message || "Appointment updated");
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((action) => (
        <button
          key={action.status}
          disabled={busy}
          onClick={() => handle(action.status)}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${action.className}`}
        >
          {busy ? "..." : action.label}
        </button>
      ))}
    </div>
  );
}
