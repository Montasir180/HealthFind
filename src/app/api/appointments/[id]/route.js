import { ObjectId } from "mongodb";

import { requireApiRole, jsonOk, jsonError } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import {
  APPOINTMENT_TRANSITIONS,
  appointmentStatusOf,
  releaseAppointmentSlot,
  serializeAppointment,
  todayKey,
} from "@/lib/appointments";
import { createNotification } from "@/lib/notifications";
import { logAudit } from "@/lib/audit";

/**
 * PATCH /api/appointments/:id { appointmentStatus }
 * Server-validated status transitions:
 *  - patient (owner): pending|confirmed -> cancelled (upcoming only)
 *  - doctor (assigned): pending -> confirmed|rejected, confirmed -> finished|cancelled
 * Clinics and arbitrary clients cannot change statuses.
 */
export async function PATCH(request, { params }) {
  const { user, response } = await requireApiRole(["patient", "operator"]);
  if (response) return response;

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) return jsonError("Invalid appointment", 400);

    const body = await request.json().catch(() => ({}));
    const toStatus = body.appointmentStatus || body.status;
    if (!toStatus || typeof toStatus !== "string") {
      return jsonError("Target status is required", 400);
    }

    const db = await getDatabase();
    const appointments = db.collection("appointments");
    const appointment = await appointments.findOne({ _id: new ObjectId(id) });
    if (!appointment) return jsonError("Appointment not found", 404);

    const isPatientOwner =
      user.role === "patient" && appointment.patientId === user.id;
    const isAssignedDoctor =
      user.role === "operator" &&
      user.operatorType === "doctor" &&
      user.operatorStatus === "approved" &&
      appointment.doctorId === user.id;

    if (!isPatientOwner && !isAssignedDoctor) {
      return jsonError("Forbidden", 403);
    }

    const fromStatus = appointmentStatusOf(appointment);
    const actor = isPatientOwner ? "patient" : "doctor";
    const allowed = APPOINTMENT_TRANSITIONS[fromStatus] || {};
    const doctorCancelsConfirmed =
      toStatus === "cancelled" &&
      fromStatus === "confirmed" &&
      isAssignedDoctor;
    if (allowed[toStatus] !== actor && !doctorCancelsConfirmed) {
      return jsonError(
        `Cannot move appointment from ${fromStatus} to ${toStatus}`,
        409
      );
    }

    if (toStatus === "finished" && appointment.paymentStatus !== "paid") {
      return jsonError("Payment must be completed before finishing the appointment", 409);
    }

    if (toStatus === "cancelled" && appointment.paymentStatus === "paid") {
      return jsonError("Paid appointments cannot be cancelled", 409);
    }

    if (
      toStatus === "cancelled" &&
      (appointment.checkoutCreationToken || appointment.stripeCheckoutSessionId)
    ) {
      return jsonError("An active payment session must expire before cancellation", 409);
    }

    if (toStatus === "cancelled" && isPatientOwner) {
      const dateKey =
        appointment.appointmentDateKey ||
        new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(
          new Date(appointment.appointmentDate)
        );
      if (dateKey < todayKey()) {
        return jsonError("Past appointments cannot be cancelled", 409);
      }
    }

    const now = new Date();
    const updatedResult = await appointments.updateOne(
      {
        _id: appointment._id,
        status: appointment.status,
        $or: [
          { appointmentStatus: fromStatus },
          { appointmentStatus: { $exists: false } },
        ],
      },
      {
        $set: {
          appointmentStatus: toStatus,
          status: toStatus,
          updatedAt: now,
          [`statusHistory.${toStatus}At`]: now,
        },
      }
    );
    if (updatedResult.matchedCount === 0) {
      return jsonError("Appointment status changed. Refresh and try again.", 409);
    }

    if (toStatus === "cancelled" || toStatus === "rejected") {
      await releaseAppointmentSlot(appointment);
    }

    await createNotification({
      userId: isPatientOwner ? appointment.doctorId : appointment.patientId,
      title: "Appointment updated",
      message: `Appointment status changed to ${toStatus}.`,
      type: "appointment",
    });

    await logAudit({
      actorId: user.id,
      actorRole: actor,
      action: `appointment.${toStatus}`,
      targetType: "appointment",
      targetId: appointment._id,
      details: { from: fromStatus },
    });

    const updated = await appointments.findOne({ _id: appointment._id });
    return jsonOk(
      { appointment: serializeAppointment(updated) },
      { message: "Appointment updated" }
    );
  } catch (error) {
    console.error("Appointment PATCH error:", error);
    return jsonError("Failed to update appointment", 500);
  }
}
