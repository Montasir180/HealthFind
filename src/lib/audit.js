import { getDatabase } from "@/lib/db";

/**
 * Best-effort audit trail for sensitive actions. Never throws into the
 * caller's request path.
 */
export async function logAudit({ actorId, actorRole, action, targetType, targetId, details = {} }) {
  try {
    const db = await getDatabase();
    await db.collection("auditLogs").insertOne({
      actorId: actorId || null,
      actorRole: actorRole || null,
      action,
      targetType: targetType || null,
      targetId: targetId ? String(targetId) : null,
      details,
      createdAt: new Date(),
    });
  } catch (error) {
    console.error("Audit log failed:", error);
  }
}
