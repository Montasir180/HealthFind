import { requireApiRole, jsonOk, jsonError, userRefValues } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import { logAudit } from "@/lib/audit";

export async function PATCH(request, { params }) {
  const { user: admin, response } = await requireApiRole(["admin"]);
  if (response) return response;

  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const accountStatus = body.accountStatus;
    if (!["active", "disabled"].includes(accountStatus)) {
      return jsonError("accountStatus must be active or disabled", 400);
    }

    if (String(id) === String(admin.id) && accountStatus === "disabled") {
      return jsonError("You cannot disable your own account", 400);
    }

    const db = await getDatabase();
    const target = await db
      .collection("user")
      .findOne({ _id: { $in: userRefValues(id) } }, { projection: { _id: 1, role: 1, email: 1 } });
    if (!target) return jsonError("User not found", 404);
    if (target.role === "admin" && accountStatus === "disabled") {
      return jsonError("Admin accounts cannot be disabled", 400);
    }

    await db.collection("user").updateOne(
      { _id: target._id },
      { $set: { accountStatus, updatedAt: new Date() } }
    );

    await logAudit({
      actorId: admin.id,
      actorRole: "admin",
      action: accountStatus === "disabled" ? "user.disabled" : "user.activated",
      targetType: "user",
      targetId: target._id,
      details: { email: target.email },
    });

    return jsonOk({}, { message: accountStatus === "disabled" ? "User disabled" : "User activated" });
  } catch (error) {
    console.error("Admin user PATCH error:", error);
    return jsonError("Failed to update user", 500);
  }
}
