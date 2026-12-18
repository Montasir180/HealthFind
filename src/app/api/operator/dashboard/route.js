import { NextResponse, connection } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/db";

export async function GET() {
  await connection();
  try {
    // 1. Authentication
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = session.user;

    // 2. Authorization
    if (
      user.role !== "operator" ||
      user.operatorStatus !== "approved"
    ) {
      return NextResponse.json(
        { success: false, message: "Operator not approved" },
        { status: 403 }
      );
    }

    const db = await getDatabase();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const isDoctor = user.operatorType === "doctor";
    const isClinic = user.operatorType === "clinic";

    if (!isDoctor && !isClinic) {
      return NextResponse.json(
        { success: false, message: "Invalid operator type" },
        { status: 400 }
      );
    }

    // 3. Find operator profile
    const profileCollection = isDoctor ? "doctors" : "clinics";

    const profile = await db.collection(profileCollection).findOne({
      userId: user.id,
    });

    if (!profile) {
      return NextResponse.json(
        { success: false, message: "Profile not found" },
        { status: 404 }
      );
    }

    // 4. Build appointment filter
    const appointmentFilter = isDoctor
      ? { doctorId: user.id }
      : { clinicId: user.id };

    const appointments = db.collection("appointments");

    // 5. Get statistics
    const [
      totalAppointments,
      todayAppointments,
      pendingAppointments,
      completedAppointments,
      uniquePatients,
    ] = await Promise.all([
      appointments.countDocuments(appointmentFilter),

      appointments.countDocuments({
        ...appointmentFilter,
        appointmentDate: {
          $gte: today,
          $lt: tomorrow,
        },
      }),

      appointments.countDocuments({
        ...appointmentFilter,
        status: "pending",
      }),

      appointments.countDocuments({
        ...appointmentFilter,
        status: { $in: ["finished", "completed"] },
      }),

      appointments.distinct("patientId", appointmentFilter),
    ]);

    return NextResponse.json({
      success: true,

      operator: {
        name: user.name,
        type: user.operatorType,
        profileId: profile._id,
      },

      statistics: {
        totalAppointments,
        todayAppointments,
        pendingAppointments,
        completedAppointments,
        totalPatients: uniquePatients.length,
      },
    });
  } catch (error) {
    console.error("Operator Dashboard API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load dashboard statistics.",
      },
      { status: 500 }
    );
  }
}