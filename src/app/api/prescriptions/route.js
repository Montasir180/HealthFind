import { ObjectId } from "mongodb";
import { connection } from "next/server";

import { requireApiRole, jsonOk, jsonError, parsePagination, cleanString } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import { ensureDashboardIndexes } from "@/lib/dashboard-setup";
import { createNotification } from "@/lib/notifications";

function serialize(p) {
  return { ...p, _id: p._id.toString(), appointmentId: p.appointmentId?.toString?.() || p.appointmentId || null };
}

export async function GET(request) {
  await connection();
  const { user, response } = await requireApiRole(["patient", "operator", "admin"]);
  if (response) return response;

  try {
    await ensureDashboardIndexes();
    const db = await getDatabase();
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);

    const filter = {};
    if (user.role === "patient") filter.patientId = user.id;
    else if (user.role === "operator") {
      if (user.operatorType !== "doctor") return jsonError("Forbidden", 403);
      filter.doctorId = user.id;
    }
    if (user.role === "admin" && searchParams.get("doctorId")) {
      filter.doctorId = searchParams.get("doctorId");
    }
    if (searchParams.get("patientId") && user.role !== "patient") {
      filter.patientId = searchParams.get("patientId");
    }

    const collection = db.collection("prescriptions");
    const [items, total] = await Promise.all([
      collection.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      collection.countDocuments(filter),
    ]);

    return jsonOk({
      prescriptions: items.map(serialize),
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (error) {
    console.error("Prescriptions GET error:", error);
    return jsonError("Failed to load prescriptions", 500);
  }
}

export async function POST(request) {
  const { user, response } = await requireApiRole(["operator"]);
  if (response) return response;
  if (user.operatorType !== "doctor" || user.operatorStatus !== "approved") {
    return jsonError("Forbidden", 403);
  }

  try {
    const body = await request.json().catch(() => ({}));
    const diagnosis = cleanString(body.diagnosis, { maxLength: 1000 });
    const patientId = body.patientId;
    const appointmentId = body.appointmentId;

    if (!diagnosis) return jsonError("Diagnosis is required", 400);
    if (!patientId || typeof patientId !== "string") {
      return jsonError("patientId is required", 400);
    }
    if (!Array.isArray(body.medications) || body.medications.length === 0 || body.medications.length > 50) {
      return jsonError("At least one medication is required", 400);
    }

    const medications = body.medications.map((med) => {
      const name = cleanString(med?.name, { maxLength: 200 });
      if (!name) throw new Error("Each medication needs a name");
      return {
        name,
        dosage: cleanString(med.dosage, { maxLength: 120 }),
        frequency: cleanString(med.frequency, { maxLength: 120 }),
        duration: cleanString(med.duration, { maxLength: 120 }),
        instructions: cleanString(med.instructions, { maxLength: 500 }),
      };
    });

    const db = await getDatabase();
    await ensureDashboardIndexes();

    // Doctor may only prescribe for a patient from their own appointment.
    const appointmentFilter = { doctorId: user.id, patientId };
    if (appointmentId) {
      if (!ObjectId.isValid(appointmentId)) return jsonError("Invalid appointment", 400);
      appointmentFilter._id = new ObjectId(appointmentId);
    } else {
      appointmentFilter.status = { $in: ["confirmed", "finished", "completed"] };
    }
    const appointment = await db.collection("appointments").findOne(
      appointmentFilter,
      { sort: { appointmentDate: -1 } }
    );
    if (!appointment) {
      return jsonError("No authorized appointment found for this patient", 403);
    }

    const prescription = {
      doctorId: user.id,
      patientId,
      appointmentId: appointment._id,
      diagnosis,
      medications,
      notes: cleanString(body.notes, { maxLength: 1000 }),
      createdAt: new Date(),
    };

    const result = await db.collection("prescriptions").insertOne(prescription);

    await createNotification({
      userId: patientId,
      title: "New prescription",
      message: "Your doctor issued a prescription. View it in your dashboard.",
      type: "prescription",
    });

    return jsonOk(
      { prescription: serialize({ ...prescription, _id: result.insertedId }) },
      { status: 201, message: "Prescription saved" }
    );
  } catch (error) {
    console.error("Prescriptions POST error:", error);
    return jsonError(error.message || "Failed to save prescription", 400);
  }
}
