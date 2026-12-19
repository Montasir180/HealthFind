"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const POLL_INTERVAL_MS = 2000;
const MAX_POLL_ATTEMPTS = 30;

export default function CheckoutReturnStatus({ checkout, sessionId }) {
  const router = useRouter();

  useEffect(() => {
    if (checkout !== "success" || !sessionId) return undefined;

    let active = true;
    let attempts = 0;
    let timeoutId;
    const controller = new AbortController();
    const toastId = `checkout-${sessionId}`;

    toast.info("Payment confirmation is processing. Refresh your appointments shortly.", {
      id: toastId,
    });

    async function checkPaymentStatus() {
      attempts += 1;

      try {
        const response = await fetch(
          `/api/payments/checkout?session_id=${encodeURIComponent(sessionId)}`,
          { cache: "no-store", signal: controller.signal }
        );
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to check payment status");
        }

        if (result.data?.paymentStatus === "paid") {
          if (!active) return;
          toast.success("Payment confirmed. Your appointment is now paid.", {
            id: toastId,
          });
          router.refresh();
          return;
        }

        if (result.data?.paymentStatus === "refunded") {
          if (!active) return;
          toast.error("This payment was refunded. Refresh your appointments for the latest status.", {
            id: toastId,
          });
          router.refresh();
          return;
        }
      } catch (error) {
        if (!active || error.name === "AbortError") return;
      }

      if (!active) return;
      if (attempts >= MAX_POLL_ATTEMPTS) {
        toast.warning(
          "Payment is still processing. Do not pay again; refresh your appointments shortly.",
          { id: toastId }
        );
        return;
      }

      timeoutId = window.setTimeout(checkPaymentStatus, POLL_INTERVAL_MS);
    }

    checkPaymentStatus();

    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [checkout, sessionId, router]);

  return null;
}
