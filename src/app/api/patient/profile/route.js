import { connection } from "next/server";

import { requireApiRole, jsonOk, jsonError, cleanString, userRefValues } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import { ensureDashboardIndexes } from "@/lib/dashboard-setup";

const ALLOWED_FIELDS = ["phone", "dateOfBirth", "gender", "address", "emergencyContact", "imageUrl"];

export async function GET() {
  await connection();
  const { user, response } = await requireApiRole(["patient"]);
  if (response) return response;

  try {
    const db = await getDatabase();
    const profile = await db.collection("patients").findOne({ userId: user.id });
    return jsonOk({
      profile: {
        name: user.name,
        email: user.email,
        phone: profile?.phone || "",
        dateOfBirth: profile?.dateOfBirth || "",
        gender: profile?.gender || "",
        address: profile?.address || "",
        emergencyContact: profile?.emergencyContact || "",
        imageUrl: profile?.imageUrl || user.image || "",
      },
    });
  } catch (error) {
    console.error("Patient profile GET error:", error);
    return jsonError("Failed to load profile", 500);
  }
}

export async function PATCH(request) {
  const { user, response } = await requireApiRole(["patient"]);
  if (response) return response;

  try {
    const body = await request.json().catch(() => ({}));
    const db = await getDatabase();
    await ensureDashboardIndexes();

    const updates = {};
    for (const field of ALLOWED_FIELDS) {
      if (body[field] !== undefined) {
        updates[field] = cleanString(body[field], { maxLength: 1000 });
      }
    }
    if (body.dateOfBirth && !/^\d{4}-\d{2}-\d{2}$/.test(body.dateOfBirth)) {
      return jsonError("Invalid date of birth", 400);
    }
    if (
      body.gender &&
      !["Male", "Female", "Other", "Prefer not to say"].includes(body.gender)
    ) {
      return jsonError("Invalid gender", 400);
    }

    if (typeof body.name === "string" && body.name.trim()) {
      await db
        .collection("user")
        .updateOne(
          { _id: { $in: userRefValues(user.id) } },
          { $set: { name: body.name.trim().slice(0, 120), updatedAt: new Date() } }
        );
    }

    if (Object.keys(updates).length) {
      await db.collection("patients").updateOne(
        { userId: user.id },
        {
          $set: { userId: user.id, ...updates, updatedAt: new Date() },
          $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true }
      );
    }

    return jsonOk({}, { message: "Profile updated" });
  } catch (error) {
    console.error("Patient profile PATCH error:", error);
    return jsonError("Failed to update profile", 500);
  }
}
