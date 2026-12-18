import { connection } from "next/server";
import { ObjectId } from "mongodb";

import { requireApiRole, jsonOk, jsonError } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import { logAudit } from "@/lib/audit";

/**
 * Private doctor document access.
 * GET    — the owning doctor or any admin only. Served with
 *          `Cache-Control: private, no-store` and `X-Content-Type-Options:
 *          nosniff`; there is no public URL for these files.
 * DELETE — the owning doctor only; also unlinks the metadata reference
 *          from the doctor document.
 */
async function loadAuthorized(request, params) {
  const { user, response } = await requireApiRole(["operator", "admin"]);
  if (response) return { response };

  const { id } = await params;
  if (!ObjectId.isValid(id)) return { response: jsonError("Invalid document", 400) };

  const db = await getDatabase();
  const doc = await db.collection("doctorDocuments").findOne({ _id: new ObjectId(id) });
  if (!doc) return { response: jsonError("Document not found", 404) };

  const isOwner = user.role === "operator" && user.operatorType === "doctor" && doc.doctorUserId === user.id;
  const isAdmin = user.role === "admin";
  if (!isOwner && !isAdmin) return { response: jsonError("Forbidden", 403) };

  return { user, db, doc, isOwner };
}

export async function GET(request, { params }) {
  await connection();
  const { response, doc } = await loadAuthorized(request, params);
  if (response) return response;

  return new Response(doc.data.buffer, {
    status: 200,
    headers: {
      "Content-Type": doc.mimeType || "application/octet-stream",
      "Content-Length": String(doc.data.length()),
      "Content-Disposition": `inline; filename="${String(doc.fileName || "document").replaceAll('"', "")}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function DELETE(request, { params }) {
  await connection();
  const { user, response, db, doc, isOwner } = await loadAuthorized(request, params);
  if (response) return response;
  if (!isOwner) return jsonError("Only the owning doctor can delete this document", 403);

  const now = new Date();
  await db.collection("doctorDocuments").deleteOne({ _id: doc._id });

  const doctors = db.collection("doctors");
  const doctor = await doctors.findOne({ userId: user.id });
  if (doctor) {
    const sets = { updatedAt: now };
    if (doctor.medicalLicenseImage?.documentId === doc._id.toString()) {
      sets.medicalLicenseImage = null;
    }
    await doctors.updateOne(
      { userId: user.id },
      {
        $set: sets,
        $pull: { qualificationCertificates: { documentId: doc._id.toString() } },
      }
    );

    await logAudit({
      actorId: user.id,
      actorRole: "operator",
      action: doc.kind === "license" ? "doctor.license_image.removed" : "doctor.certificate.removed",
      targetType: "doctor",
      targetId: doctor._id,
      details: { kind: doc.kind, documentId: doc._id.toString() },
    });
  }

  const updated = await doctors.findOne({ userId: user.id });
  return jsonOk({
    medicalLicenseImage: updated?.medicalLicenseImage || null,
    qualificationCertificates: updated?.qualificationCertificates || [],
  }, { message: "Document deleted" });
}
