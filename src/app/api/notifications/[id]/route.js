import { ObjectId } from "mongodb";

import { requireApiRole, jsonOk, jsonError } from "@/lib/api";
import { getDatabase } from "@/lib/db";

export async function PATCH(_request, { params }) {
  const { user, response } = await requireApiRole(["patient", "operator", "admin"]);
  if (response) return response;

  try {
    const { id } = await params;
    if (!ObjectId.isValid(id)) return jsonError("Invalid notification", 400);

    const db = await getDatabase();
    const result = await db.collection("notifications").updateOne(
      { _id: new ObjectId(id), userId: user.id },
      { $set: { isRead: true } }
    );

    if (!result.matchedCount) return jsonError("Notification not found", 404);
    return jsonOk({}, { message: "Notification marked as read" });
  } catch (error) {
    console.error("Notification PATCH error:", error);
    return jsonError("Failed to update notification", 500);
  }
}
