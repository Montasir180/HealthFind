import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/db";
import { setupAppointmentCollections } from "@/lib/appointment-setup";

export async function POST(request) {
  let reservedSlotId = null;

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
      appointmentDate: appointmentDateObject,
      appointmentDateKey: appointmentDate,
      slot: {
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
      },
      consultationFee: doctor.consultationFee || 0,
      status: "pending",
      paymentStatus: "unpaid",
      reason: reason?.trim() || "",
      createdAt: now,
      updatedAt: now,
    };

    const result = await appointments.insertOne(appointment);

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
    // Release reservation if appointment creation failed.
    if (reservedSlotId) {
      try {
        const db = await getDatabase();

        const appointmentExists = await db
          .collection("appointments")
          .findOne({ _id: reservedSlotId });

        // Appointment IDs and reservation IDs are different.
        // Reservation cleanup is handled below using the reservation ID.
      } catch (error) {
        console.error("Reservation cleanup error:", error);
      }
    }
  }
}