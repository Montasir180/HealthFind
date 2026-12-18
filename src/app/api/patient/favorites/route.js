import { connection } from "next/server";

import { requireApiRole, jsonOk, jsonError } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import { ensureDashboardIndexes } from "@/lib/dashboard-setup";

export async function GET() {
  await connection();
  const { user, response } = await requireApiRole(["patient"]);
  if (response) return response;

  try {
    await ensureDashboardIndexes();
    const db = await getDatabase();
    const favorites = await db
      .collection("favorites")
      .find({ patientId: user.id })
      .sort({ createdAt: -1 })
      .toArray();

    if (!favorites.length) return jsonOk({ favorites: [] });

    const doctors = await db
      .collection("doctors")
      .find(
        { userId: { $in: favorites.map((f) => f.doctorId) } },
        { projection: { userId: 1, name: 1, specialization: 1, hospitalName: 1, qualification: 1, experience: 1, consultationFee: 1 } }
      )
      .toArray();
    const byId = new Map(doctors.map((d) => [d.userId, d]));

    return jsonOk({
      favorites: favorites
        .map((f) => ({ _id: f._id.toString(), doctor: byId.get(f.doctorId) || null, createdAt: f.createdAt }))
        .filter((f) => f.doctor),
    });
  } catch (error) {
    console.error("Favorites GET error:", error);
    return jsonError("Failed to load favorites", 500);
  }
}

export async function POST(request) {
  const { user, response } = await requireApiRole(["patient"]);
  if (response) return response;

  try {
    const body = await request.json().catch(() => ({}));
    const doctorId = body.doctorId;
    if (!doctorId || typeof doctorId !== "string") {
      return jsonError("doctorId is required", 400);
    }

    const db = await getDatabase();
    await ensureDashboardIndexes();

    const doctor = await db.collection("doctors").findOne({
      userId: doctorId,
      verificationStatus: "approved",
      isActive: true,
    });
    if (!doctor) return jsonError("Doctor not found", 404);

    await db.collection("favorites").updateOne(
      { patientId: user.id, doctorId },
      { $setOnInsert: { patientId: user.id, doctorId, createdAt: new Date() } },
      { upsert: true }
    );

    return jsonOk({}, { message: "Doctor added to favorites", status: 201 });
  } catch (error) {
    if (error.code === 11000) return jsonError("Already in favorites", 409);
    console.error("Favorites POST error:", error);
    return jsonError("Failed to add favorite", 500);
  }
}

export async function DELETE(request) {
  const { user, response } = await requireApiRole(["patient"]);
  if (response) return response;

  try {
    const doctorId = new URL(request.url).searchParams.get("doctorId");
    if (!doctorId) return jsonError("doctorId is required", 400);

    const db = await getDatabase();
    await db.collection("favorites").deleteOne({ patientId: user.id, doctorId });
    return jsonOk({}, { message: "Doctor removed from favorites" });
  } catch (error) {
    console.error("Favorites DELETE error:", error);
    return jsonError("Failed to remove favorite", 500);
  }
}
