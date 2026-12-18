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
      { status: "finished", label: "Finished", className: "bg-emerald-600 text-white hover:bg-emerald-700" },
      { status: "cancelled", label: "Cancel", className: "bg-red-50 text-red-600 hover:bg-red-100" },
    ],
  },
};

export default function AppointmentActions({ appointment, actor }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const appointmentStatus = appointment.appointmentStatus || appointment.status;
  const canPay =
    actor === "patient" &&
    appointmentStatus === "confirmed" &&
    appointment.paymentStatus === "unpaid" &&
    Number(appointment.consultationFee) > 0;
  const actions = (ACTIONS[actor]?.[appointmentStatus] || []).filter((action) => {
    if (action.status === "finished") return appointment.paymentStatus === "paid";
    if (action.status === "cancelled") {
      return appointment.paymentStatus !== "paid" && !appointment.checkoutInProgress;
    }
    return true;
  });

  if (!actions.length && !canPay) return null;

  async function handle(status) {
    setBusy(true);
    try {
      const response = await fetch(`/api/appointments/${appointment._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointmentStatus: status }),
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

  async function handlePayNow() {
    setBusy(true);
    try {
      const response = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointmentId: appointment._id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to start checkout");
      const checkoutUrl = data.data?.checkoutUrl;
      if (typeof checkoutUrl !== "string") throw new Error("Checkout URL was not returned");
      window.location.assign(checkoutUrl);
    } catch (error) {
      toast.error(error.message);
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {canPay && (
        <button
          disabled={busy}
          onClick={handlePayNow}
          className="rounded-lg bg-[#123EAD] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#102A56] disabled:opacity-50"
        >
          {busy ? "..." : "Pay Now"}
        </button>
      )}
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
