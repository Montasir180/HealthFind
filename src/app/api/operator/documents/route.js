import { connection } from "next/server";
import { ObjectId } from "mongodb";

import { requireApiRole, jsonOk, jsonError } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import { validateImageFile, PRIVATE_DOCUMENT_KINDS, MAX_CERTIFICATES } from "@/lib/uploads";
import { logAudit } from "@/lib/audit";
import { ensureDashboardIndexes } from "@/lib/dashboard-setup";

/**
 * Sensitive doctor documents (medical license image, qualification
 * certificates). These are stored as binary in MongoDB — never on ImgBB —
 * and are only served through GET /api/operator/documents/[id] to the
 * owning doctor or an admin. The doctor document only stores metadata
 * (ids, names, sizes); no public URLs exist for these files.
 *
 * POST multipart formData: file + kind ("license" | "certificate")
 */
export async function POST(request) {
  await connection();
  const { user, response } = await requireApiRole(["operator"]);
  if (response) return response;
  if (user.operatorType !== "doctor") return jsonError("Forbidden", 403);

  try {
    const formData = await request.formData();
    const kind = String(formData.get("kind") || "");
    if (!PRIVATE_DOCUMENT_KINDS.includes(kind)) {
      return jsonError("kind must be license or certificate", 400);
    }

    const file = formData.get("file");
    const validation = await validateImageFile(file);
    if (!validation.ok) return jsonError(validation.message, 400);

    const db = await getDatabase();
    await ensureDashboardIndexes();
    const doctors = db.collection("doctors");
    const doctor = await doctors.findOne({ userId: user.id });
    if (!doctor) return jsonError("Doctor profile not found", 404);

    if (kind === "certificate" && (doctor.qualificationCertificates?.length || 0) >= MAX_CERTIFICATES) {
      return jsonError(`You can store at most ${MAX_CERTIFICATES} certificates`, 400);
    }

    const now = new Date();
    const doc = {
      doctorUserId: user.id,
      kind,
      fileName: String(file.name || "document").slice(0, 200),
      mimeType: validation.mimeType,
      size: validation.buffer.length,
      data: validation.buffer,
      createdAt: now,
    };
    const result = await db.collection("doctorDocuments").insertOne(doc);
    const documentId = result.insertedId.toString();
    const meta = {
      documentId,
      fileName: doc.fileName,
      mimeType: doc.mimeType,
      size: doc.size,
      uploadedAt: now,
    };

    if (kind === "license") {
      // Replace previous license: drop the old private file.
      if (doctor.medicalLicenseImage?.documentId && ObjectId.isValid(doctor.medicalLicenseImage.documentId)) {
        await db
          .collection("doctorDocuments")
          .deleteOne({ _id: new ObjectId(doctor.medicalLicenseImage.documentId) })
          .catch(() => {});
      }
      await doctors.updateOne(
        { userId: user.id },
        { $set: { medicalLicenseImage: meta, updatedAt: now } }
      );
    } else {
      await doctors.updateOne(
        { userId: user.id },
        { $push: { qualificationCertificates: meta }, $set: { updatedAt: now } }
      );
    }

    await logAudit({
      actorId: user.id,
      actorRole: "operator",
      action: kind === "license" ? "doctor.license_image.updated" : "doctor.certificate.added",
      targetType: "doctor",
      targetId: doctor._id,
      details: { kind, documentId },
    });

    const updated = await doctors.findOne({ userId: user.id });
    return jsonOk(
      {
        document: meta,
        medicalLicenseImage: updated.medicalLicenseImage || null,
        qualificationCertificates: updated.qualificationCertificates || [],
      },
      { status: 201, message: "Document stored privately" }
    );
  } catch (error) {
    console.error("Doctor document upload error:", error);
    return jsonError("Failed to store document", 500);
  }
}
