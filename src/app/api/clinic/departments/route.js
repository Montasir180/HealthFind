import { connection } from "next/server";

import { requireApiRole, jsonOk, jsonError, cleanString } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import { ensureDashboardIndexes } from "@/lib/dashboard-setup";

function requireClinic(user) {
  return user.role === "operator" && user.operatorType === "clinic" && user.operatorStatus === "approved";
}

export async function GET() {
  await connection();
  const { user, response } = await requireApiRole(["operator"]);
  if (response) return response;
  if (!requireClinic(user)) return jsonError("Forbidden", 403);

  try {
    const db = await getDatabase();
    const departments = await db
      .collection("departments")
      .find({ clinicId: user.id })
      .sort({ name: 1 })
      .toArray();
    return jsonOk({
      departments: departments.map((d) => ({ ...d, _id: d._id.toString() })),
    });
  } catch (error) {
    console.error("Clinic departments GET error:", error);
    return jsonError("Failed to load departments", 500);
  }
}

export async function POST(request) {
  const { user, response } = await requireApiRole(["operator"]);
  if (response) return response;
  if (!requireClinic(user)) return jsonError("Forbidden", 403);

  try {
    const body = await request.json().catch(() => ({}));
    const name = cleanString(body.name, { maxLength: 120 });
    if (!name) return jsonError("Department name is required", 400);

    const db = await getDatabase();
    await ensureDashboardIndexes();

    const result = await db.collection("departments").insertOne({
      clinicId: user.id,
      name,
      description: cleanString(body.description, { maxLength: 1000 }),
      imageUrl: cleanString(body.imageUrl, { maxLength: 1000 }),
      isActive: body.isActive !== false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return jsonOk(
      { departmentId: result.insertedId.toString() },
      { status: 201, message: "Department created" }
    );
  } catch (error) {
    if (error.code === 11000) return jsonError("A department with this name already exists", 409);
    console.error("Clinic departments POST error:", error);
    return jsonError("Failed to create department", 500);
  }
}
