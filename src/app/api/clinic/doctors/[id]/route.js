import { ObjectId } from "mongodb";

import { requireApiRole, jsonOk, jsonError } from "@/lib/api";
import { getDatabase } from "@/lib/db";

export async function PATCH(request, { params }) {
  const { user, response } = await requireApiRole(["operator"]);
  if (response) return response;
  if (user.operatorType !== "clinic") return jsonError("Forbidden", 403);

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) return jsonError("Invalid association", 400);

    const body = await request.json().catch(() => ({}));
    if (typeof body.isActive !== "boolean") return jsonError("isActive must be a boolean", 400);

    const db = await getDatabase();
    const result = await db.collection("clinicDoctors").updateOne(
      { _id: new ObjectId(id), clinicId: user.id },
      { $set: { isActive: body.isActive, updatedAt: new Date() } }
    );
    if (!result.matchedCount) return jsonError("Association not found", 404);

    return jsonOk({}, { message: body.isActive ? "Doctor activated" : "Doctor deactivated" });
  } catch (error) {
    console.error("Clinic doctor PATCH error:", error);
    return jsonError("Failed to update association", 500);
  }
}
