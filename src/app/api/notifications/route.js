import { connection } from "next/server";

import { requireApiRole, jsonOk, jsonError, parsePagination } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import { ensureDashboardIndexes } from "@/lib/dashboard-setup";

export async function GET(request) {
  await connection();
  const { user, response } = await requireApiRole(["patient", "operator", "admin"]);
  if (response) return response;

  try {
    await ensureDashboardIndexes();
    const db = await getDatabase();
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);
    const filter = { userId: user.id };
    if (searchParams.get("unread") === "1") filter.isRead = false;

    const collection = db.collection("notifications");
    const [items, total, unreadCount] = await Promise.all([
      collection.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      collection.countDocuments(filter),
      collection.countDocuments({ userId: user.id, isRead: false }),
    ]);

    return jsonOk({
      notifications: items.map((n) => ({
        ...n,
        _id: n._id.toString(),
        createdAt: n.createdAt?.toISOString?.() || n.createdAt,
      })),
      unreadCount,
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (error) {
    console.error("Notifications GET error:", error);
    return jsonError("Failed to load notifications", 500);
  }
}
