import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { setupAppointmentCollections } from "@/lib/appointment-setup";

export async function POST() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || session.user.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await setupAppointmentCollections();

    return NextResponse.json({
      success: true,
      message: "Appointments collection setup completed.",
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { success: false, message: "Setup failed." },
      { status: 500 }
    );
  }
}