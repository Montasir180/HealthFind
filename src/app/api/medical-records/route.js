import { ObjectId } from "mongodb";
import { connection } from "next/server";

import { requireApiRole, jsonOk, jsonError, cleanString } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import { ensureDashboardIndexes } from "@/lib/dashboard-setup";

/** Patient's own records and prescriptions (medical history). */
export async function GET() {
  await connection();
  const { user, response } = await requireApiRole(["patient"]);
  if (response) return response;

  try {
    await ensureDashboardIndexes();
    const db = await getDatabase();
    const [records, prescriptions] = await Promise.all([
      db.collection("medicalRecords").find({ patientId: user.id }).sort({ createdAt: -1 }).limit(50).toArray(),
      db.collection("prescriptions").find({ patientId: user.id }).sort({ createdAt: -1 }).limit(50).toArray(),
    ]);

    const serialize = (item) => ({
      ...item,
      _id: item._id.toString(),
      appointmentId: item.appointmentId?.toString?.() || item.appointmentId || null,
    });

    return jsonOk({
      records: records.map(serialize),
      prescriptions: prescriptions.map(serialize),
    });
  } catch (error) {
    console.error("Medical records GET error:", error);
    return jsonError("Failed to load medical history", 500);
  }
}

/** Doctors add visit notes/records tied to their own appointments. */
export async function POST(request) {
  const { user, response } = await requireApiRole(["operator"]);
  if (response) return response;
  if (user.operatorType !== "doctor" || user.operatorStatus !== "approved") {
    return jsonError("Forbidden", 403);
  }

  try {
    const body = await request.json().catch(() => ({}));
    const patientId = body.patientId;
    const diagnosis = cleanString(body.diagnosis, { maxLength: 1000 });
    const notes = cleanString(body.notes, { maxLength: 4000 });
    if (!patientId || typeof patientId !== "string") return jsonError("patientId is required", 400);
    if (!diagnosis && !notes) return jsonError("Diagnosis or notes are required", 400);

    const documents = Array.isArray(body.documents)
      ? body.documents
          .map((d) => ({ name: cleanString(d?.name, { maxLength: 200 }), url: cleanString(d?.url, { maxLength: 1000 }) }))
          .filter((d) => d.name)
          .slice(0, 20)
      : [];

    const db = await getDatabase();
    await ensureDashboardIndexes();

    const appointmentFilter = { doctorId: user.id, patientId };
    if (body.appointmentId) {
      if (!ObjectId.isValid(body.appointmentId)) return jsonError("Invalid appointment", 400);
      appointmentFilter._id = new ObjectId(body.appointmentId);
    }
    const appointment = await db.collection("appointments").findOne(appointmentFilter, {
      sort: { appointmentDate: -1 },
    });
    if (!appointment) return jsonError("No authorized appointment found for this patient", 403);

    const record = {
      doctorId: user.id,
      patientId,
      appointmentId: appointment._id,
      diagnosis,
      notes,
      documents,
      createdAt: new Date(),
    };
    const result = await db.collection("medicalRecords").insertOne(record);

    return jsonOk(
      { record: { ...record, _id: result.insertedId.toString(), appointmentId: record.appointmentId.toString() } },
      { status: 201, message: "Medical record saved" }
    );
  } catch (error) {
    console.error("Medical records POST error:", error);
    return jsonError("Failed to save medical record", 500);
  }
}
