
import { NextResponse, connection } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/db";

export async function GET() {
  await connection();
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || session.user.role !== "operator") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id, operatorType } = session.user;

    if (!["doctor", "clinic"].includes(operatorType)) {
      return NextResponse.json(
        { success: false, message: "Invalid operator type" },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const collection =
      operatorType === "doctor" ? "doctors" : "clinics";

    const profile = await db.collection(collection).findOne({
      userId: id,
    });

    if (!profile) {
      return NextResponse.json(
        { success: false, message: "Profile not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      profile: {
        ...profile,
        _id: profile._id.toString(),
        // ImgBB delete URLs are server-only credentials for deletion;
        // never send them to the browser.
        imageDeleteUrl: undefined,
        clinicImages: (profile.clinicImages || []).map((img) => ({
          url: img.url,
          name: img.name || "",
          uploadedAt: img.uploadedAt || null,
        })),
      },
    });
  } catch (error) {
    console.error("Operator profile GET error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to retrieve profile" },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || session.user.role !== "operator") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id, operatorType } = session.user;

    if (!["doctor", "clinic"].includes(operatorType)) {
      return NextResponse.json(
        { success: false, message: "Invalid operator type" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const db = await getDatabase();

    const collection =
      operatorType === "doctor" ? "doctors" : "clinics";

    const allowedFields =
      operatorType === "doctor"
        ? [
            "specialization",
            "qualification",
            "experience",
            "hospitalName",
            "consultationFee",
            "about",
            "location",
          ]
        : [
            "address",
            "phone",
          ];

    const updates = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updates[field] = body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields provided" },
        { status: 400 }
      );
    }

    if (
      updates.experience !== undefined &&
      (!Number.isInteger(updates.experience) ||
        updates.experience < 0 ||
        updates.experience > 80)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid experience value" },
        { status: 400 }
      );
    }

    if (
      updates.consultationFee !== undefined &&
      (typeof updates.consultationFee !== "number" ||
        updates.consultationFee < 0 ||
        updates.consultationFee > 100000)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid consultation fee" },
        { status: 400 }
      );
    }

    const result = await db.collection(collection).updateOne(
      { userId: id },
      {
        $set: {
          ...updates,
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, message: "Profile not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully",
    });
  } catch (error) {
    console.error("Operator profile PATCH error:", error);

    return NextResponse.json(
      { success: false, message: "Profile update failed" },
      { status: 500 }
    );
  }
}
