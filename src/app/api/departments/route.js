import { connection, NextResponse } from "next/server";
import { getCollection } from "@/lib/db";

export async function GET() {
  await connection();

  try {
    const doctorsCollection = await getCollection("doctors");

    const doctors = await doctorsCollection
      .find({
        verificationStatus: "approved",
        isActive: true,
      })
      .project({
        department: 1,
        specialization: 1,
        specialty: 1,
      })
      .toArray();

    const counts = {};

    doctors.forEach((doctor) => {
      const department =
        doctor.department ||
        doctor.specialization ||
        doctor.specialty;

      if (!department) return;

      const name = String(department).trim().toLowerCase();
      if (!name) return;

      counts[name] = (counts[name] || 0) + 1;
    });

    return NextResponse.json(
      { success: true, counts },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Department API Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch departments" },
      { status: 500 }
    );
  }
}