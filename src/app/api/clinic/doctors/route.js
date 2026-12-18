import { connection } from "next/server";

import { requireApiRole, jsonOk, jsonError } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import { ensureDashboardIndexes } from "@/lib/dashboard-setup";

function requireClinic(user) {
  return user.role === "operator" && user.operatorType === "clinic" && user.operatorStatus === "approved";
}

export async function GET() {
  await connection();
  const { user, response } = await requireApiRole(["operator"]);
  if (response) return response;
  if (!requireClinic(user)) return jsonError("Forbidden", 403);

  try {
    const db = await getDatabase();
    const links = await db
      .collection("clinicDoctors")
      .find({ clinicId: user.id })
      .sort({ createdAt: -1 })
      .toArray();

    if (!links.length) return jsonOk({ doctors: [] });

    const doctors = await db
      .collection("doctors")
      .find(
        { userId: { $in: links.map((l) => l.doctorId) } },
        { projection: { userId: 1, name: 1, specialization: 1, hospitalName: 1, qualification: 1, experience: 1, verificationStatus: 1, isActive: 1 } }
      )
      .toArray();
    const byId = new Map(doctors.map((d) => [d.userId, d]));

    return jsonOk({
      doctors: links
        .map((link) => ({
          associationId: link._id.toString(),
          isActive: link.isActive !== false,
          createdAt: link.createdAt,
          doctor: byId.get(link.doctorId) || null,
        }))
        .filter((entry) => entry.doctor),
    });
  } catch (error) {
    console.error("Clinic doctors GET error:", error);
    return jsonError("Failed to load clinic doctors", 500);
  }
}

export async function POST(request) {
  const { user, response } = await requireApiRole(["operator"]);
  if (response) return response;
  if (!requireClinic(user)) return jsonError("Forbidden", 403);

  try {
    const body = await request.json().catch(() => ({}));
    const doctorId = body.doctorId;
    if (!doctorId || typeof doctorId !== "string") return jsonError("doctorId is required", 400);

    const db = await getDatabase();
    await ensureDashboardIndexes();

    // Only approved doctors can be associated. This never changes the
    // doctor's own verification status (admin-only).
    const doctor = await db.collection("doctors").findOne(
      { userId: doctorId, verificationStatus: "approved" },
      { projection: { userId: 1, name: 1 } }
    );
    if (!doctor) return jsonError("Approved doctor not found", 404);

    await db.collection("clinicDoctors").updateOne(
      { clinicId: user.id, doctorId },
      {
        $set: { clinicId: user.id, doctorId, isActive: true, updatedAt: new Date() },
        $setOnInsert: { createdAt: new Date() },
      },
      { upsert: true }
    );

    return jsonOk({}, { status: 201, message: "Doctor added to clinic" });
  } catch (error) {
    console.error("Clinic doctors POST error:", error);
    return jsonError("Failed to add doctor", 500);
  }
}
