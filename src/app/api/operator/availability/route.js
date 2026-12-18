import { NextResponse, connection } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { getAvailabilityCollection } from "@/lib/availability";

export async function GET() {
  await connection();
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (
      !session ||
      session.user.role !== "operator" ||
      session.user.operatorType !== "doctor" ||
      session.user.operatorStatus !== "approved"
    ) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 403 }
      );
    }

    const collection = await getAvailabilityCollection();

    const availability = await collection
      .find({ doctorId: session.user.id })
      .toArray();

    return NextResponse.json({
      success: true,
      availability: availability.map((item) => ({
        ...item,
        _id: item._id.toString(),
      })),
    });
  } catch (error) {
    console.error("Availability GET error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to load availability" },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (
      !session ||
      session.user.role !== "operator" ||
      session.user.operatorType !== "doctor" ||
      session.user.operatorStatus !== "approved"
    ) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 403 }
      );
    }

    const body = await request.json();

    const allowedDays = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];

    if (
      !allowedDays.includes(body.dayOfWeek) ||
      !Array.isArray(body.slots) ||
      body.slots.length === 0 ||
      body.slots.length > 50
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid availability data" },
        { status: 400 }
      );
    }

    const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/;

    const slots = body.slots.map((slot) => {
      if (
        !timePattern.test(slot.startTime) ||
        !timePattern.test(slot.endTime)
      ) {
        throw new Error("Invalid time format");
      }

      const start =
        Number(slot.startTime.slice(0, 2)) * 60 +
        Number(slot.startTime.slice(3));

      const end =
        Number(slot.endTime.slice(0, 2)) * 60 +
        Number(slot.endTime.slice(3));

      if (start >= end) {
        throw new Error("End time must be after start time");
      }

      return {
        startTime: slot.startTime,
        endTime: slot.endTime,
        isActive: slot.isActive !== false,
      };
    });

    slots.sort((a, b) => a.startTime.localeCompare(b.startTime));

    for (let i = 1; i < slots.length; i++) {
      if (slots[i].startTime < slots[i - 1].endTime) {
        return NextResponse.json(
          { success: false, message: "Time slots cannot overlap" },
          { status: 400 }
        );
      }
    }

    const collection = await getAvailabilityCollection();

    await collection.updateOne(
      {
        doctorId: session.user.id,
        dayOfWeek: body.dayOfWeek,
      },
      {
        $set: {
          slots,
          isActive: body.isActive !== false,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          doctorId: session.user.id,
          dayOfWeek: body.dayOfWeek,
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );

    return NextResponse.json({
      success: true,
      message: "Availability saved successfully",
    });
  } catch (error) {
    console.error("Availability PUT error:", error);

    return NextResponse.json(
      { success: false, message: error.message || "Failed to save availability" },
      { status: 400 }
    );
  }
}