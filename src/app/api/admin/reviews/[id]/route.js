import { ObjectId } from "mongodb";

import { requireApiRole, jsonOk, jsonError } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import { logAudit } from "@/lib/audit";

export async function PATCH(request, { params }) {
  const { user, response } = await requireApiRole(["admin"]);
  if (response) return response;

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) return jsonError("Invalid review", 400);
    const body = await request.json().catch(() => ({}));
    if (typeof body.isActive !== "boolean") return jsonError("isActive must be a boolean", 400);

    const db = await getDatabase();
    const result = await db
      .collection("reviews")
      .updateOne({ _id: new ObjectId(id) }, { $set: { isActive: body.isActive, updatedAt: new Date() } });
    if (!result.matchedCount) return jsonError("Review not found", 404);

    await logAudit({
      actorId: user.id,
      actorRole: "admin",
      action: body.isActive ? "review.shown" : "review.hidden",
      targetType: "review",
      targetId: id,
    });

    return jsonOk({}, { message: body.isActive ? "Review shown" : "Review hidden" });
  } catch (error) {
    console.error("Admin review PATCH error:", error);
    return jsonError("Failed to update review", 500);
  }
}

export async function DELETE(_request, { params }) {
  const { user, response } = await requireApiRole(["admin"]);
  if (response) return response;

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) return jsonError("Invalid review", 400);

    const db = await getDatabase();
    const result = await db.collection("reviews").deleteOne({ _id: new ObjectId(id) });
    if (!result.deletedCount) return jsonError("Review not found", 404);

    await logAudit({
      actorId: user.id,
      actorRole: "admin",
      action: "review.deleted",
      targetType: "review",
      targetId: id,
    });

    return jsonOk({}, { message: "Review deleted" });
  } catch (error) {
    console.error("Admin review DELETE error:", error);
    return jsonError("Failed to delete review", 500);
  }
}
