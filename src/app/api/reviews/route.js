import { connection } from "next/server";

import { requireApiRole, jsonOk, jsonError, cleanString } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import { ensureDashboardIndexes } from "@/lib/dashboard-setup";

/**
 * GET  /api/reviews?doctorId=...  public list of active reviews for a doctor.
 * POST /api/reviews { doctorId, rating (1-5), comment }
 *        patient-only; requires a completed appointment with that doctor.
 *        One review per patient+doctor (re-posting updates it).
 */
export async function GET(request) {
  await connection();
  try {
    const { searchParams } = new URL(request.url);
    const doctorId = searchParams.get("doctorId");
    if (!doctorId) return jsonError("doctorId is required", 400);

    const db = await getDatabase();
    const reviews = await db
      .collection("reviews")
      .find({ doctorId, isActive: { $ne: false } }, { projection: { patientName: 1, rating: 1, comment: 1, createdAt: 1 } })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    return jsonOk({
      reviews: reviews.map((r) => ({ ...r, _id: r._id.toString(), createdAt: r.createdAt?.toISOString?.() || r.createdAt })),
    });
  } catch (error) {
    console.error("Reviews GET error:", error);
    return jsonError("Failed to load reviews", 500);
  }
}

export async function POST(request) {
  const { user, response } = await requireApiRole(["patient"]);
  if (response) return response;

  try {
    const body = await request.json().catch(() => ({}));
    const doctorId = body.doctorId;
    const rating = Number(body.rating);
    const comment = cleanString(body.comment, { maxLength: 1000 });

    if (!doctorId || typeof doctorId !== "string") return jsonError("doctorId is required", 400);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return jsonError("rating must be an integer between 1 and 5", 400);
    }

    const db = await getDatabase();
    await ensureDashboardIndexes();

    const completed = await db.collection("appointments").findOne({
      patientId: user.id,
      doctorId,
      status: { $in: ["finished", "completed"] },
    });
    if (!completed) {
      return jsonError("You can only review a doctor after a finished appointment", 403);
    }

    const now = new Date();
    await db.collection("reviews").updateOne(
      { patientId: user.id, doctorId },
      {
        $set: {
          patientId: user.id,
          doctorId,
          patientName: user.name || "Patient",
          rating,
          comment,
          isActive: true,
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );

    return jsonOk({}, { status: 201, message: "Review saved" });
  } catch (error) {
    console.error("Reviews POST error:", error);
    return jsonError("Failed to save review", 500);
  }
}

