import { ObjectId } from "mongodb";

import { getDatabase } from "@/lib/db";
import { getStripe, STRIPE_CURRENCY } from "@/lib/stripe";

function confirmedAppointmentFilter() {
  return {
    $or: [
      { appointmentStatus: "confirmed" },
      { appointmentStatus: { $exists: false }, status: "confirmed" },
    ],
  };
}

async function recordProcessedEvent(events, event) {
  try {
    await events.insertOne({
      _id: event.id,
      type: event.type,
      processedAt: new Date(),
    });
  } catch (error) {
    if (error.code !== 11000) throw error;
  }
}

export async function POST(request) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret || !process.env.STRIPE_SECRET_KEY) {
    console.error("Stripe webhook requires STRIPE_WEBHOOK_SECRET and STRIPE_SECRET_KEY");
    return Response.json({ received: false, message: "Webhook is not configured" }, { status: 503 });
  }
  if (!signature) {
    return Response.json({ received: false, message: "Missing Stripe signature" }, { status: 400 });
  }

  let event;
  try {
    const body = await request.text();
    event = getStripe().webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error) {
    console.error("Stripe webhook signature verification failed:", error.message);
    return Response.json({ received: false, message: "Invalid Stripe signature" }, { status: 400 });
  }

  try {
    const db = await getDatabase();
    const events = db.collection("stripeWebhookEvents");
    if (await events.findOne({ _id: event.id }, { projection: { _id: 1 } })) {
      return Response.json({ received: true, duplicate: true });
    }

    if (event.type === "checkout.session.expired") {
      const session = event.data.object;
      await db.collection("appointments").updateOne(
        { stripeCheckoutSessionId: session.id, paymentStatus: "unpaid" },
        {
          $unset: {
            stripeCheckoutSessionId: "",
            stripeCheckoutIdempotencyKey: "",
            checkoutCreationToken: "",
            checkoutCreationExpiresAt: "",
          },
        }
      );
    } else if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      const session = event.data.object;

      if (session.payment_status === "paid") {
        const appointmentId = session.metadata?.appointmentId;
        const patientId = session.metadata?.patientId;
        const idempotencyKey = session.metadata?.checkoutIdempotencyKey;

        if (
          !appointmentId ||
          !ObjectId.isValid(appointmentId) ||
          !patientId ||
          session.client_reference_id !== appointmentId ||
          !idempotencyKey ||
          session.mode !== "payment" ||
          session.currency !== STRIPE_CURRENCY
        ) {
          return Response.json({ received: false, message: "Invalid checkout metadata" }, { status: 400 });
        }

        const appointments = db.collection("appointments");
        const appointmentObjectId = new ObjectId(appointmentId);
        const identityFilter = {
          $or: [
            { stripeCheckoutSessionId: session.id },
            {
              stripeCheckoutSessionId: { $exists: false },
              stripeCheckoutIdempotencyKey: idempotencyKey,
            },
          ],
        };
        const appointment = await appointments.findOne({
          _id: appointmentObjectId,
          patientId,
          $and: [confirmedAppointmentFilter(), identityFilter],
        });

        if (appointment) {
          const expectedAmount = Math.round(Number(appointment.consultationFee) * 100);
          if (!Number.isSafeInteger(expectedAmount) || expectedAmount <= 0 || session.amount_total !== expectedAmount) {
            console.error("Stripe webhook amount does not match appointment fee", {
              eventId: event.id,
              appointmentId,
            });
            return Response.json({ received: false, message: "Checkout amount mismatch" }, { status: 400 });
          }

          const paymentIntentId =
            typeof session.payment_intent === "string"
              ? session.payment_intent
              : session.payment_intent?.id;
          const result = await appointments.updateOne(
            {
              _id: appointmentObjectId,
              patientId,
              paymentStatus: "unpaid",
              $and: [confirmedAppointmentFilter(), identityFilter],
            },
            {
              $set: {
                paymentStatus: "paid",
                stripeCheckoutSessionId: session.id,
                ...(paymentIntentId ? { stripePaymentIntentId: paymentIntentId } : {}),
                paidAt: new Date(),
                updatedAt: new Date(),
              },
              $unset: {
                stripeCheckoutIdempotencyKey: "",
                checkoutCreationToken: "",
                checkoutCreationExpiresAt: "",
              },
            }
          );

          if (result.matchedCount === 0) {
            const current = await appointments.findOne({ _id: appointmentObjectId });
            if (
              current?.paymentStatus !== "paid" ||
              current.stripeCheckoutSessionId !== session.id
            ) {
              return Response.json({ received: false, message: "Appointment payment state changed" }, { status: 409 });
            }
          }
        } else {
          const alreadyPaid = await appointments.findOne({
            _id: appointmentObjectId,
            patientId,
            paymentStatus: "paid",
            stripeCheckoutSessionId: session.id,
          });
          if (!alreadyPaid) {
            return Response.json({ received: false, message: "No matching confirmed appointment" }, { status: 409 });
          }
        }
      }
    }

    await recordProcessedEvent(events, event);
    return Response.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook processing error:", error);
    return Response.json({ received: false, message: "Webhook processing failed" }, { status: 500 });
  }
}
