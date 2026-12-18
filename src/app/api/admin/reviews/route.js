import { connection } from "next/server";

import { requireApiRole, jsonOk, jsonError, parsePagination } from "@/lib/api";
import { getDatabase } from "@/lib/db";

export async function GET(request) {
  await connection();
  const { response } = await requireApiRole(["admin"]);
  if (response) return response;

  try {
    const db = await getDatabase();
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);

    const collection = db.collection("reviews");
    const [items, total] = await Promise.all([
      collection.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      collection.countDocuments({}),
    ]);

    return jsonOk({
      reviews: items.map((r) => ({ ...r, _id: r._id.toString(), createdAt: r.createdAt?.toISOString?.() || r.createdAt })),
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (error) {
    console.error("Admin reviews GET error:", error);
    return jsonError("Failed to load reviews", 500);
  }
}
