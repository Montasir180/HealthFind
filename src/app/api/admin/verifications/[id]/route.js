import { ObjectId } from "mongodb";

import { requireApiRole, jsonOk, jsonError, userRefValues } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import { logAudit } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";

const DECISIONS = {
  approved: { verificationStatus: "approved", operatorStatus: "approved", isActive: true },
  rejected: { verificationStatus: "rejected", operatorStatus: "rejected", isActive: false },
  suspended: { verificationStatus: "suspended", operatorStatus: "suspended", isActive: false },
};

export async function PATCH(request, { params }) {
  const { user: admin, response } = await requireApiRole(["admin"]);
  if (response) return response;

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) return jsonError("Invalid application", 400);

    const body = await request.json().catch(() => ({}));
    const type = body.type;
    const decision = body.decision;
    if (!["doctor", "clinic"].includes(type)) return jsonError("type must be doctor or clinic", 400);
    if (!DECISIONS[decision]) return jsonError("Invalid decision", 400);

    const db = await getDatabase();
    const collectionName = type === "doctor" ? "doctors" : "clinics";
    const profile = await db.collection(collectionName).findOne({ _id: new ObjectId(id) });
    if (!profile) return jsonError("Application not found", 404);

    const outcome = DECISIONS[decision];
    const now = new Date();

    await db.collection(collectionName).updateOne(
      { _id: profile._id },
      {
        $set: {
          verificationStatus: outcome.verificationStatus,
          isActive: outcome.isActive,
          updatedAt: now,
          verifiedAt: decision === "approved" ? now : profile.verifiedAt || null,
          verificationNote: typeof body.note === "string" ? body.note.slice(0, 1000) : "",
        },
      }
    );

    if (profile.userId) {
      await db
        .collection("user")
        .updateOne(
          { _id: { $in: userRefValues(profile.userId) } },
          { $set: { operatorStatus: outcome.operatorStatus, updatedAt: now } }
        );
    }

    await logAudit({
      actorId: admin.id,
      actorRole: "admin",
      action: `verification.${decision}`,
      targetType: type,
      targetId: profile._id,
      details: { userId: profile.userId },
    });

    await createNotification({
      userId: profile.userId,
      title: decision === "approved" ? "Registration approved" : "Registration update",
      message:
        decision === "approved"
          ? "Your HealthFind registration was approved. You can now access your dashboard."
          : `Your HealthFind registration was ${decision}. Please contact support for details.`,
      type: "verification",
    });

    return jsonOk({}, { message: `${type === "doctor" ? "Doctor" : "Clinic"} ${decision}` });
  } catch (error) {
    console.error("Admin verification PATCH error:", error);
    return jsonError("Failed to update verification", 500);
  }
}
