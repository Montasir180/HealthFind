import { connection } from "next/server";

import { requireApiRole, jsonOk, jsonError, parsePagination } from "@/lib/api";
import { getDatabase } from "@/lib/db";

const SAFE_FIELDS = {
  name: 1,
  email: 1,
  role: 1,
  accountType: 1,
  operatorType: 1,
  operatorStatus: 1,
  accountStatus: 1,
  image: 1,
  createdAt: 1,
  emailVerified: 1,
};

export async function GET(request) {
  await connection();
  const { response } = await requireApiRole(["admin"]);
  if (response) return response;

  try {
    const db = await getDatabase();
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);
    const filter = {};

    const role = searchParams.get("role");
    if (role && ["patient", "operator", "admin"].includes(role)) filter.role = role;

    const operatorType = searchParams.get("operatorType");
    if (operatorType && ["doctor", "clinic"].includes(operatorType)) {
      filter.operatorType = operatorType;
    }

    const q = searchParams.get("q")?.trim();
    if (q) {
      const regex = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const users = db.collection("user");
    const [items, total] = await Promise.all([
      users.find(filter, { projection: SAFE_FIELDS }).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      users.countDocuments(filter),
    ]);

    return jsonOk({
      users: items.map((u) => ({ ...u, _id: u._id.toString(), createdAt: u.createdAt?.toISOString?.() || u.createdAt })),
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (error) {
    console.error("Admin users GET error:", error);
    return jsonError("Failed to load users", 500);
  }
}
