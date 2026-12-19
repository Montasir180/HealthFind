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
  const session =
    event.data?.object?.object === "checkout.session"
      ? event.data.object
      : null;

  try {
    await events.insertOne({
      _id: event.id,
      type: event.type,
      ...(session && {
        stripeCheckoutSessionId: session.id,
        appointmentId: session.metadata?.appointmentId || null,
        paymentStatus: session.payment_status || null,
      }),
      processedAt: new Date(),
    });
  } catch (error) {
    if (error.code !== 11000) throw error;
  }
}

function eventDate(event) {
  return new Date(event.created * 1000);
}

function paymentIntentIdOf(value) {
  return typeof value === "string" ? value : value?.id || null;
}

async function getPaymentMethod(session) {
  const paymentIntentId = paymentIntentIdOf(session.payment_intent);
  if (!paymentIntentId) {
    return session.payment_method_types?.join(", ") || "Unknown";
  }

  try {
    const paymentIntent = await getStripe().paymentIntents.retrieve(paymentIntentId, {
      expand: ["latest_charge"],
    });
    const charge =
      typeof paymentIntent.latest_charge === "object"
        ? paymentIntent.latest_charge
        : null;

    return (
      charge?.payment_method_details?.type ||
      paymentIntent.payment_method?.type ||
      session.payment_method_types?.join(", ") ||
      "Unknown"
    );
  } catch (error) {
    console.error("Unable to retrieve Stripe payment method details:", error);
    return session.payment_method_types?.join(", ") || "Unknown";
  }
}

async function saveTransaction(db, { appointment, event, session, paymentStatus, paymentMethod }) {
  const patientRef =
    ObjectId.isValid(appointment.patientId)
      ? new ObjectId(appointment.patientId)
      : appointment.patientId;
  const [patient, doctor] = await Promise.all([
    db.collection("user").findOne(
      { _id: patientRef },
      { projection: { name: 1, email: 1 } }
    ),
    db.collection("doctors").findOne(
      { userId: appointment.doctorId },
      { projection: { name: 1 } }
    ),
  ]);
  const now = eventDate(event);
  const transaction = {
    transactionId: paymentIntentIdOf(session.payment_intent) || session.id,
    stripeCheckoutSessionId: session.id,
    stripePaymentIntentId: paymentIntentIdOf(session.payment_intent),
    appointmentId: appointment._id.toString(),
    patientId: appointment.patientId,
    patientName: patient?.name || "Patient",
    patientEmail: patient?.email || "",
    doctorId: appointment.doctorId,
    doctorName: doctor?.name || "Doctor",
    amount: session.amount_total,
    currency: session.currency || STRIPE_CURRENCY,
    paymentMethod,
    paymentStatus,
    transactionDate: now,
    updatedAt: new Date(),
  };
  const transactions = db.collection("transactions");
  const existing = await transactions.findOne({ _id: session.id });

  if (!existing) {
    try {
      await transactions.insertOne({
        _id: session.id,
        ...transaction,
        createdAt: now,
      });
      return;
    } catch (error) {
      if (error.code !== 11000) throw error;
    }
  }

  const current = await transactions.findOne({ _id: session.id });
  if (
    (current?.paymentStatus === "refunded" && paymentStatus !== "refunded") ||
    (current?.paymentStatus === "paid" && paymentStatus === "failed")
  ) {
    return;
  }

  await transactions.updateOne(
    { _id: session.id },
    { $set: transaction },
    { upsert: true }
  );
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
          console.error("Stripe webhook checkout metadata invalid", {
            eventId: event.id,
            checkoutSessionId: session.id,
            hasAppointmentId: Boolean(appointmentId),
            hasPatientId: Boolean(patientId),
            clientReferenceMatches: session.client_reference_id === appointmentId,
            hasIdempotencyKey: Boolean(idempotencyKey),
            mode: session.mode,
            currency: session.currency,
          });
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

          const paymentIntentId = paymentIntentIdOf(session.payment_intent);
          const paymentMethod = await getPaymentMethod(session);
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
                stripeAmountTotal: session.amount_total,
                stripeCurrency: session.currency || STRIPE_CURRENCY,
                stripePaymentMethod: paymentMethod,
                paidAt: eventDate(event),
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
              !["paid", "refunded"].includes(current?.paymentStatus) ||
              current.stripeCheckoutSessionId !== session.id
            ) {
              console.error("Stripe webhook appointment payment state changed", {
                eventId: event.id,
                checkoutSessionId: session.id,
                appointmentId,
              });
              return Response.json({ received: false, message: "Appointment payment state changed" }, { status: 409 });
            }
          }

          console.info("Stripe webhook confirmed appointment payment", {
            eventId: event.id,
            checkoutSessionId: session.id,
            appointmentId,
          });
          await saveTransaction(db, {
            appointment,
            event,
            session,
            paymentStatus: "paid",
            paymentMethod,
          });
        } else {
          const alreadyPaid = await appointments.findOne({
            _id: appointmentObjectId,
            patientId,
            paymentStatus: { $in: ["paid", "refunded"] },
            stripeCheckoutSessionId: session.id,
          });
          if (!alreadyPaid) {
            console.error("Stripe webhook could not find matching confirmed appointment", {
              eventId: event.id,
              checkoutSessionId: session.id,
              appointmentId,
            });
            return Response.json({ received: false, message: "No matching confirmed appointment" }, { status: 409 });
          }

          const paymentMethod = await getPaymentMethod(session);
          await saveTransaction(db, {
            appointment: alreadyPaid,
            event,
            session,
            paymentStatus: "paid",
            paymentMethod,
          });
        }
      } else if (event.type === "checkout.session.completed") {
        console.warn("Stripe Checkout completed before payment settled", {
          eventId: event.id,
          checkoutSessionId: session.id,
          paymentStatus: session.payment_status,
        });
      }
    } else if (event.type === "checkout.session.async_payment_failed") {
      const session = event.data.object;
      const appointmentId = session.metadata?.appointmentId;
      const patientId = session.metadata?.patientId;
      const idempotencyKey = session.metadata?.checkoutIdempotencyKey;

      if (
        appointmentId &&
        ObjectId.isValid(appointmentId) &&
        patientId &&
        session.client_reference_id === appointmentId &&
        idempotencyKey &&
        session.mode === "payment" &&
        session.currency === STRIPE_CURRENCY
      ) {
        const appointment = await db.collection("appointments").findOne({
          _id: new ObjectId(appointmentId),
          patientId,
          $and: [
            confirmedAppointmentFilter(),
            {
              $or: [
                { stripeCheckoutSessionId: session.id },
                {
                  stripeCheckoutSessionId: { $exists: false },
                  stripeCheckoutIdempotencyKey: idempotencyKey,
                },
              ],
            },
          ],
        });

        if (appointment) {
          const expectedAmount = Math.round(Number(appointment.consultationFee) * 100);
          if (!Number.isSafeInteger(expectedAmount) || expectedAmount <= 0 || session.amount_total !== expectedAmount) {
            return Response.json({ received: false, message: "Checkout amount mismatch" }, { status: 400 });
          }

          await saveTransaction(db, {
            appointment,
            event,
            session,
            paymentStatus: "failed",
            paymentMethod: await getPaymentMethod(session),
          });
          await db.collection("appointments").updateOne(
            {
              _id: appointment._id,
              stripeCheckoutSessionId: session.id,
              paymentStatus: "unpaid",
            },
            {
              $unset: {
                stripeCheckoutSessionId: "",
                stripeCheckoutIdempotencyKey: "",
              },
              $set: { updatedAt: new Date() },
            }
          );
        }
      }
    } else if (event.type === "charge.refunded") {
      const charge = event.data.object;
      const paymentIntentId = paymentIntentIdOf(charge.payment_intent);
      if (paymentIntentId) {
        const hasRefund = charge.amount_refunded > 0;
        const transactionUpdate = {
          amountRefunded: charge.amount_refunded,
          refundUpdatedAt: eventDate(event),
          updatedAt: new Date(),
        };
        if (hasRefund) transactionUpdate.paymentStatus = "refunded";
        await db.collection("transactions").updateMany(
          { stripePaymentIntentId: paymentIntentId },
          { $set: transactionUpdate }
        );
        if (hasRefund) {
          await db.collection("appointments").updateOne(
            { stripePaymentIntentId: paymentIntentId, paymentStatus: "paid" },
            { $set: { paymentStatus: "refunded", updatedAt: new Date() } }
          );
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
