import { ObjectId } from "mongodb";

import { requireApiRole, jsonOk, jsonError, cleanString } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import { logAudit } from "@/lib/audit";

export async function PATCH(request, { params }) {
  const { user, response } = await requireApiRole(["admin"]);
  if (response) return response;

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) return jsonError("Invalid department", 400);

    const body = await request.json().catch(() => ({}));
    const updates = { updatedAt: new Date() };
    if (body.name !== undefined) {
      const name = cleanString(body.name, { maxLength: 120 });
      if (!name) return jsonError("Department name is required", 400);
      updates.name = name;
    }
    if (body.description !== undefined) updates.description = cleanString(body.description, { maxLength: 1000 });
    if (body.imageUrl !== undefined) updates.imageUrl = cleanString(body.imageUrl, { maxLength: 1000 });
    if (body.isActive !== undefined) updates.isActive = body.isActive !== false;

    const db = await getDatabase();
    const result = await db.collection("departments").updateOne(
      { _id: new ObjectId(id), clinicId: null },
      { $set: updates }
    );
    if (!result.matchedCount) return jsonError("Department not found", 404);

    await logAudit({
      actorId: user.id,
      actorRole: "admin",
      action: "department.updated",
      targetType: "department",
      targetId: id,
    });

    return jsonOk({}, { message: "Department updated" });
  } catch (error) {
    if (error.code === 11000) return jsonError("A department with this name already exists", 409);
    console.error("Admin department PATCH error:", error);
    return jsonError("Failed to update department", 500);
  }
}

export async function DELETE(_request, { params }) {
  const { user, response } = await requireApiRole(["admin"]);
  if (response) return response;

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) return jsonError("Invalid department", 400);

    const db = await getDatabase();
    const result = await db
      .collection("departments")
      .deleteOne({ _id: new ObjectId(id), clinicId: null });
    if (!result.deletedCount) return jsonError("Department not found", 404);

    await logAudit({
      actorId: user.id,
      actorRole: "admin",
      action: "department.deleted",
      targetType: "department",
      targetId: id,
      details: { scope: "platform" },
    });

    return jsonOk({}, { message: "Department deleted" });
  } catch (error) {
    console.error("Admin department DELETE error:", error);
    return jsonError("Failed to delete department", 500);
  }
}
