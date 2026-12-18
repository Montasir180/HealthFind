import { NextResponse, connection } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/db";
import { setupAppointmentCollections } from "@/lib/appointment-setup";
import { createNotification } from "@/lib/notifications";
import { requireApiRole, jsonOk, jsonError, parsePagination } from "@/lib/api";
import {
  APPOINTMENT_STATUSES,
  appointmentScopeFilter,
  enrichAppointments,
  serializeAppointment,
} from "@/lib/appointments";

export async function GET(request) {
  await connection();
  const { user, response } = await requireApiRole([
    "patient",
    "operator",
    "admin",
  ]);
  if (response) return response;

  try {
    const scope = await appointmentScopeFilter(user);
    if (!scope) return jsonError("Forbidden", 403);

    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);
    const filter = { ...scope };

    const status = searchParams.get("status");
    if (status && APPOINTMENT_STATUSES.includes(status)) filter.status = status;

    const date = searchParams.get("date");
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      filter.appointmentDateKey = date;
    }

    const doctorId = searchParams.get("doctorId");
    if (doctorId && user.role !== "operator") filter.doctorId = doctorId;
    if (doctorId && user.role === "operator" && user.operatorType === "clinic") {
      filter.$and = [
        scope.$or ? { $or: scope.$or } : {},
        { doctorId },
      ];
      delete filter.$or;
    }

    const clinicId = searchParams.get("clinicId");
    if (clinicId && user.role === "admin") filter.clinicId = clinicId;

    const patientId = searchParams.get("patientId");
    if (patientId && user.role === "admin") filter.patientId = patientId;

    const q = searchParams.get("q")?.trim();
    if (q) {
      const db = await getDatabase();
      const regex = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
      const [docMatches, patMatches] = await Promise.all([
        db.collection("doctors").find({ name: regex }, { projection: { userId: 1 } }).toArray(),
        db.collection("user").find({ name: regex }, { projection: { _id: 1 } }).toArray(),
      ]);
      const doctorUserIds = docMatches.map((d) => d.userId);
      const patientIds = patMatches.flatMap((u) => [String(u._id)]);
      const clauses = [];
      if (doctorUserIds.length) clauses.push({ doctorId: { $in: doctorUserIds } });
      if (patientIds.length) clauses.push({ patientId: { $in: patientIds } });
      if (clauses.length) {
        filter.$and = [...(filter.$and || []), { $or: clauses }];
      } else {
        // No doctor/patient matches the search: empty result set.
        filter.$and = [...(filter.$and || []), { _id: { $exists: false } }];
      }
    }

    const db = await getDatabase();
    const collection = db.collection("appointments");
    const [items, total] = await Promise.all([
      collection.find(filter).sort({ appointmentDate: -1, createdAt: -1 }).skip(skip).limit(limit).toArray(),
      collection.countDocuments(filter),
    ]);

    const enriched = await enrichAppointments(items);

    return jsonOk({
      appointments: enriched.map(serializeAppointment),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("Appointments GET error:", error);
    return jsonError("Failed to load appointments", 500);
  }
}

export async function POST(request) {
  let reservedSlotId = null;
  let createdAppointmentId = null;

  try {
    // 1. Authentication
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || session.user.role !== "patient") {
      return NextResponse.json(
        { success: false, message: "Only patients can book appointments." },
        { status: 403 }
      );
    }

    // 2. Request validation
    const body = await request.json();

    const { doctorId, appointmentDate, startTime, reason } = body;

    if (
      !doctorId ||
      !appointmentDate ||
      !startTime ||
      !/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate) ||
      !/^([01]\d|2[0-3]):([0-5]\d)$/.test(startTime)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid booking information." },
        { status: 400 }
      );
    }

    if (reason && (typeof reason !== "string" || reason.length > 1000)) {
      return NextResponse.json(
        { success: false, message: "Invalid appointment reason." },
        { status: 400 }
      );
    }

    // 3. Validate date using Bangladesh time
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Dhaka",
    }).format(new Date());

    if (appointmentDate < today) {
      return NextResponse.json(
        { success: false, message: "Cannot book a past date." },
        { status: 400 }
      );
    }

    const appointmentDateObject = new Date(
      `${appointmentDate}T00:00:00+06:00`
    );

    if (Number.isNaN(appointmentDateObject.getTime())) {
      return NextResponse.json(
        { success: false, message: "Invalid appointment date." },
        { status: 400 }
      );
    }

    const dayOfWeek = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      timeZone: "Asia/Dhaka",
    }).format(appointmentDateObject);

    const { appointments, appointmentSlots } =
      await setupAppointmentCollections();

    const db = await getDatabase();

    // 4. Find approved doctor
    const doctor = await db.collection("doctors").findOne({
      userId: doctorId,
      verificationStatus: "approved",
      isActive: true,
    });

    if (!doctor) {
      return NextResponse.json(
        { success: false, message: "Doctor is unavailable." },
        { status: 404 }
      );
    }

    // 5. Check doctor's availability
    const availability = await db.collection("availability").findOne({
      doctorId,
      dayOfWeek,
      isActive: true,
    });

    const selectedSlot = availability?.slots?.find(
      (slot) =>
        slot.startTime === startTime &&
        slot.isActive !== false
    );

    if (!selectedSlot) {
      return NextResponse.json(
        { success: false, message: "This time slot is unavailable." },
        { status: 400 }
      );
    }

    // 6. Atomically reserve the slot
    const reservation = await appointmentSlots.insertOne({
      doctorId,
      patientId: session.user.id,
      appointmentDateKey: appointmentDate,
      startTime: selectedSlot.startTime,
      endTime: selectedSlot.endTime,
      createdAt: new Date(),
    });

    reservedSlotId = reservation.insertedId;

    // 7. Create appointment
    const now = new Date();

    const appointment = {
      patientId: session.user.id,
      doctorId,
      clinicId: doctor.clinicId || null,
      appointmentDate: appointmentDateObject,
      appointmentDateKey: appointmentDate,
      slot: {
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
      },
      consultationFee: doctor.consultationFee || 0,
      appointmentStatus: "pending",
      status: "pending",
      paymentStatus: "unpaid",
      reason: reason?.trim() || "",
      createdAt: now,
      updatedAt: now,
    };

    const result = await appointments.insertOne(appointment);
    createdAppointmentId = result.insertedId;

    // Link the reservation to the appointment so it can be released on
    // cancellation/rejection.
    await appointmentSlots.updateOne(
      { _id: reservedSlotId },
      { $set: { appointmentId: createdAppointmentId } }
    );

    await createNotification({
      userId: doctorId,
      title: "New appointment request",
      message: `A patient booked ${appointmentDate} at ${startTime}.`,
      type: "appointment",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Appointment booked successfully.",
        appointmentId: result.insertedId.toString(),
      },
      { status: 201 }
    );
  } catch (error) {
    // Duplicate slot means another patient already booked it.
    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "Sorry! This time slot has already been booked.",
        },
        { status: 409 }
      );
    }

    console.error("Appointment booking error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to book appointment." },
      { status: 500 }
    );
  } finally {
    // Release the slot reservation if the appointment was never created.
    if (reservedSlotId && !createdAppointmentId) {
      try {
        const db = await getDatabase();
        await db.collection("appointmentSlots").deleteOne({ _id: reservedSlotId });
      } catch (error) {
        console.error("Reservation cleanup error:", error);
      }
    }
  }
}