import { randomUUID } from "node:crypto";
import { ObjectId } from "mongodb";

import { requireApiRole, jsonOk, jsonError } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import { appointmentStatusOf } from "@/lib/appointments";
import { getStripe, STRIPE_CURRENCY } from "@/lib/stripe";

function confirmedAppointmentFilter() {
  return {
    $or: [
      { appointmentStatus: "confirmed" },
      { appointmentStatus: { $exists: false }, status: "confirmed" },
    ],
  };
}

function checkoutUrlFor(session) {
  if (session.status !== "open" || !session.url) return null;
  return session.url;
}

export async function GET(request) {
  const { user, response } = await requireApiRole(["patient"]);
  if (response) return response;

  const sessionId = new URL(request.url).searchParams.get("session_id");
  if (!sessionId || sessionId.length > 255) {
    return jsonError("A valid session_id is required", 400);
  }

  try {
    const appointment = await (await getDatabase())
      .collection("appointments")
      .findOne(
        { patientId: user.id, stripeCheckoutSessionId: sessionId },
        { projection: { paymentStatus: 1 } }
      );

    if (!appointment) return jsonError("Checkout session not found", 404);
    return jsonOk({ paymentStatus: appointment.paymentStatus || "unpaid" });
  } catch (error) {
    console.error("Stripe Checkout status lookup error:", error);
    return jsonError("Unable to check payment status", 500);
  }
}

export async function POST(request) {
  const { user, response } = await requireApiRole(["patient"]);
  if (response) return response;

  const body = await request.json().catch(() => null);
  const appointmentId = body?.appointmentId;
  if (typeof appointmentId !== "string" || !ObjectId.isValid(appointmentId)) {
    return jsonError("A valid appointmentId is required", 400);
  }

  const stripeSecret = process.env.STRIPE_SECRET_KEY;
  const siteUrl = process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL;
  if (!stripeSecret || !siteUrl) {
    console.error("Stripe Checkout requires STRIPE_SECRET_KEY and BETTER_AUTH_URL");
    return jsonError("Online payments are not configured", 503);
  }

  const appointments = (await getDatabase()).collection("appointments");
  const appointmentObjectId = new ObjectId(appointmentId);
  let appointment = await appointments.findOne({ _id: appointmentObjectId });

  if (!appointment) return jsonError("Appointment not found", 404);
  if (appointment.patientId !== user.id) return jsonError("Forbidden", 403);
  if (appointmentStatusOf(appointment) !== "confirmed") {
    return jsonError("Only confirmed appointments can be paid", 409);
  }
  if (appointment.paymentStatus !== "unpaid") {
    return jsonError("This appointment is not awaiting payment", 409);
  }

  const amount = Math.round(Number(appointment.consultationFee) * 100);
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return jsonError("This appointment does not have a payable consultation fee", 409);
  }

  let stripe;
  try {
    stripe = getStripe();
  } catch (error) {
    console.error("Stripe Checkout configuration error:", error);
    return jsonError("Online payments are not configured", 503);
  }

  if (appointment.stripeCheckoutSessionId) {
    let existingSession;
    try {
      existingSession = await stripe.checkout.sessions.retrieve(
        appointment.stripeCheckoutSessionId
      );
    } catch (error) {
      console.error("Unable to retrieve existing Stripe Checkout session:", error);
      return jsonError("Unable to verify the existing payment session", 502);
    }
    const existingUrl = checkoutUrlFor(existingSession);
    if (existingUrl) return jsonOk({ checkoutUrl: existingUrl });
    if (existingSession.payment_status === "paid") {
      return jsonError("Payment confirmation is processing. Refresh your appointments shortly.", 409);
    }
    if (existingSession.status !== "expired") {
      return jsonError("This payment session cannot be reused. Contact support.", 409);
    }

    await appointments.updateOne(
      {
        _id: appointmentObjectId,
        paymentStatus: "unpaid",
        stripeCheckoutSessionId: existingSession.id,
      },
      {
        $unset: {
          stripeCheckoutSessionId: "",
          stripeCheckoutIdempotencyKey: "",
          checkoutCreationToken: "",
          checkoutCreationExpiresAt: "",
        },
      }
    );
    appointment = await appointments.findOne({ _id: appointmentObjectId });
    if (!appointment || appointment.paymentStatus !== "unpaid") {
      return jsonError("This appointment is no longer awaiting payment", 409);
    }
  }

  const lockToken = randomUUID();
  const now = new Date();
  const lockedAppointment = await appointments.findOneAndUpdate(
    {
      _id: appointmentObjectId,
      patientId: user.id,
      paymentStatus: "unpaid",
      ...confirmedAppointmentFilter(),
      $and: [
        {
          $or: [
            { checkoutCreationExpiresAt: { $exists: false } },
            { checkoutCreationExpiresAt: { $lt: now } },
          ],
        },
      ],
    },
    {
      $set: {
        checkoutCreationToken: lockToken,
        checkoutCreationExpiresAt: new Date(now.getTime() + 5 * 60 * 1000),
      },
    },
    { returnDocument: "after" }
  );

  if (!lockedAppointment) {
    return jsonError("Checkout is already being prepared. Try again shortly.", 409);
  }

  const idempotencyKey =
    lockedAppointment.stripeCheckoutIdempotencyKey ||
    `healthfind-${appointmentId}-${randomUUID()}`;
  const keyed = await appointments.updateOne(
    { _id: appointmentObjectId, checkoutCreationToken: lockToken },
    { $set: { stripeCheckoutIdempotencyKey: idempotencyKey } }
  );
  if (keyed.matchedCount === 0) {
    return jsonError("Checkout could not be prepared. Please try again.", 409);
  }

  try {
    const doctor = await (await getDatabase())
      .collection("doctors")
      .findOne({ userId: lockedAppointment.doctorId }, { projection: { name: 1 } });
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        line_items: [
          {
            price_data: {
              currency: STRIPE_CURRENCY,
              unit_amount: amount,
              product_data: {
                name: `Consultation with ${doctor?.name || "your doctor"}`,
              },
            },
            quantity: 1,
          },
        ],
        client_reference_id: appointmentId,
        metadata: {
          appointmentId,
          patientId: user.id,
          checkoutIdempotencyKey: idempotencyKey,
        },
        success_url: new URL(
          "/dashboard/patient/appointments?checkout=success&session_id={CHECKOUT_SESSION_ID}",
          siteUrl
        ).toString(),
        cancel_url: new URL(
          "/dashboard/patient/appointments?checkout=cancelled",
          siteUrl
        ).toString(),
      },
      { idempotencyKey }
    );

    if (!session.url) {
      throw new Error("Stripe did not return a Checkout URL");
    }

    const stored = await appointments.updateOne(
      {
        _id: appointmentObjectId,
        checkoutCreationToken: lockToken,
        paymentStatus: "unpaid",
        ...confirmedAppointmentFilter(),
      },
      {
        $set: { stripeCheckoutSessionId: session.id },
        $unset: {
          checkoutCreationToken: "",
          checkoutCreationExpiresAt: "",
        },
      }
    );

    if (stored.matchedCount === 0) {
      const current = await appointments.findOne({ _id: appointmentObjectId });
      if (current?.paymentStatus === "paid" && current.stripeCheckoutSessionId === session.id) {
        return jsonOk({ checkoutUrl: session.url });
      }
      if (session.status === "open") {
        await stripe.checkout.sessions.expire(session.id);
      }
      return jsonError("Appointment changed before checkout could be started", 409);
    }

    return jsonOk({ checkoutUrl: session.url });
  } catch (error) {
    await appointments.updateOne(
      { _id: appointmentObjectId, checkoutCreationToken: lockToken },
      {
        $unset: {
          checkoutCreationToken: "",
          checkoutCreationExpiresAt: "",
        },
      }
    );
    console.error("Stripe Checkout session creation error:", error);
    return jsonError("Unable to start checkout. Please try again.", 502);
  }
}
