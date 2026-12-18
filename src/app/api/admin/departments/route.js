import { connection } from "next/server";

import { requireApiRole, jsonOk, jsonError, cleanString } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import { ensureDashboardIndexes } from "@/lib/dashboard-setup";
import { logAudit } from "@/lib/audit";

export async function GET() {
  await connection();
  const { response } = await requireApiRole(["admin"]);
  if (response) return response;

  try {
    const db = await getDatabase();
    const departments = await db
      .collection("departments")
      .find({ clinicId: null })
      .sort({ name: 1 })
      .toArray();
    return jsonOk({
      departments: departments.map((d) => ({ ...d, _id: d._id.toString() })),
    });
  } catch (error) {
    console.error("Admin departments GET error:", error);
    return jsonError("Failed to load departments", 500);
  }
}

export async function POST(request) {
  const { user, response } = await requireApiRole(["admin"]);
  if (response) return response;

  try {
    const body = await request.json().catch(() => ({}));
    const name = cleanString(body.name, { maxLength: 120 });
    if (!name) return jsonError("Department name is required", 400);

    const db = await getDatabase();
    await ensureDashboardIndexes();

    const result = await db.collection("departments").insertOne({
      clinicId: null,
      name,
      description: cleanString(body.description, { maxLength: 1000 }),
      imageUrl: cleanString(body.imageUrl, { maxLength: 1000 }),
      isActive: body.isActive !== false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await logAudit({
      actorId: user.id,
      actorRole: "admin",
      action: "department.created",
      targetType: "department",
      targetId: result.insertedId,
      details: { name, scope: "platform" },
    });

    return jsonOk(
      { departmentId: result.insertedId.toString() },
      { status: 201, message: "Department created" }
    );
  } catch (error) {
    if (error.code === 11000) return jsonError("A department with this name already exists", 409);
    console.error("Admin departments POST error:", error);
    return jsonError("Failed to create department", 500);
  }
}
