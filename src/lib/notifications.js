import { getDatabase } from "@/lib/db";

/** Best-effort in-app notification. Never throws into the caller's path. */
export async function createNotification({ userId, title, message, type = "info" }) {
  if (!userId) return;
  try {
    const db = await getDatabase();
    await db.collection("notifications").insertOne({
      userId: String(userId),
      title,
      message,
      type,
      isRead: false,
      createdAt: new Date(),
    });
  } catch (error) {
    console.error("Notification creation failed:", error);
  }
}
