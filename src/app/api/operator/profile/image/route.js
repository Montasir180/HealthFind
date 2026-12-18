import { connection } from "next/server";
import { ObjectId } from "mongodb";

import { requireApiRole, jsonOk, jsonError } from "@/lib/api";
import { getDatabase } from "@/lib/db";
import { uploadToImgBB, deleteFromImgBB } from "@/lib/imgbb";
import {
  validateImageFile,
  sanitizeClinicImages,
  PUBLIC_IMAGE_CATEGORIES,
  MAX_CLINIC_IMAGES,
} from "@/lib/uploads";
import { logAudit } from "@/lib/audit";
import { ensureDashboardIndexes } from "@/lib/dashboard-setup";

/**
 * Public doctor images (profile picture, clinic/hospital images) via ImgBB.
 * These are safe to display publicly. Sensitive documents (medical license,
 * certificates) must NOT use this route — see /api/operator/documents.
 *
 * POST   multipart formData: file + category ("profile" | "clinic")
 * DELETE ?category=profile | ?category=clinic&url=<stored url>
 *
 * Both pending and approved doctors may manage their own images; only the
 * owning doctor (session user) can change their own document.
 */
/** Delete a MongoDB-fallback image owned by this doctor. Never throws. */
async function deleteStoredImage(db, storageId, doctorUserId) {
  if (!storageId || !ObjectId.isValid(storageId)) return;
  try {
    await db
      .collection("publicImages")
      .deleteOne({ _id: new ObjectId(storageId), doctorUserId });
  } catch {
    // best-effort cleanup
  }
}

async function requireDoctor() {
  const { user, response } = await requireApiRole(["operator"]);
  if (response) return { response };
  if (user.operatorType !== "doctor") return { response: jsonError("Forbidden", 403) };
  return { user };
}

export async function POST(request) {
  await connection();
  const { user, response } = await requireDoctor();
  if (response) return response;

  try {
    const formData = await request.formData();
    const category = String(formData.get("category") || "");
    if (!PUBLIC_IMAGE_CATEGORIES.includes(category)) {
      return jsonError("category must be profile or clinic", 400);
    }

    const file = formData.get("file");
    const validation = await validateImageFile(file);
    if (!validation.ok) return jsonError(validation.message, 400);

    const db = await getDatabase();
    await ensureDashboardIndexes();
    const doctors = db.collection("doctors");
    const doctor = await doctors.findOne({ userId: user.id });
    if (!doctor) return jsonError("Doctor profile not found", 404);

    if (category === "clinic" && (doctor.clinicImages?.length || 0) >= MAX_CLINIC_IMAGES) {
      return jsonError(`You can store at most ${MAX_CLINIC_IMAGES} clinic images`, 400);
    }

    // Primary storage: ImgBB. If ImgBB rejects the upload (it returns
    // 400/code 111 "Internal upload error" when the key/IP is rate-limited
    // or blocked), fall back to MongoDB so doctors are never stuck — the
    // image is then served from /api/images/<id>.
    let uploaded;
    try {
      uploaded = await uploadToImgBB(validation.buffer, {
        name: file.name,
        mimeType: validation.mimeType,
      });
      uploaded.storage = "imgbb";
      uploaded.storageId = null;
    } catch (error) {
      if (error.code === "IMGBB_NOT_CONFIGURED") throw error;
      console.error("ImgBB upload failed, falling back to MongoDB storage:", error.message);
      const stored = await db.collection("publicImages").insertOne({
        doctorUserId: user.id,
        category,
        mimeType: validation.mimeType,
        size: validation.buffer.length,
        data: validation.buffer,
        createdAt: new Date(),
      });
      uploaded = {
        url: `/api/images/${stored.insertedId.toString()}`,
        deleteUrl: null,
        storage: "mongodb",
        storageId: stored.insertedId.toString(),
      };
    }

    const now = new Date();
    if (category === "profile") {
      await doctors.updateOne(
        { userId: user.id },
        {
          $set: {
            imageUrl: uploaded.url,
            imageDeleteUrl: uploaded.deleteUrl,
            imageStorage: uploaded.storage,
            imageStorageId: uploaded.storageId,
            updatedAt: now,
          },
        }
      );
      if (doctor.imageDeleteUrl && doctor.imageDeleteUrl !== uploaded.deleteUrl) {
        await deleteFromImgBB(doctor.imageDeleteUrl);
      }
      if (doctor.imageStorage === "mongodb" && doctor.imageStorageId && doctor.imageStorageId !== uploaded.storageId) {
        await deleteStoredImage(db, doctor.imageStorageId, user.id);
      }
    } else {
      await doctors.updateOne(
        { userId: user.id },
        {
          $push: {
            clinicImages: {
              url: uploaded.url,
              deleteUrl: uploaded.deleteUrl,
              storage: uploaded.storage,
              storageId: uploaded.storageId,
              name: String(file.name || "").slice(0, 200),
              uploadedAt: now,
            },
          },
          $set: { updatedAt: now },
        }
      );
    }

    await logAudit({
      actorId: user.id,
      actorRole: "operator",
      action: category === "profile" ? "doctor.profile_image.updated" : "doctor.clinic_image.added",
      targetType: "doctor",
      targetId: doctor._id,
      details: { category },
    });

    const updated = await doctors.findOne({ userId: user.id });
    return jsonOk(
      {
        imageUrl: updated.imageUrl || "",
        clinicImages: sanitizeClinicImages(updated.clinicImages),
      },
      { status: 201, message: "Image uploaded" }
    );
  } catch (error) {
    if (error.code === "IMGBB_NOT_CONFIGURED") return jsonError(error.message, 503);
    console.error("Doctor image upload error:", error);
    return jsonError(error.message || "Image upload failed", 500);
  }
}

export async function DELETE(request) {
  await connection();
  const { user, response } = await requireDoctor();
  if (response) return response;

  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || "";
    if (!PUBLIC_IMAGE_CATEGORIES.includes(category)) {
      return jsonError("category must be profile or clinic", 400);
    }

    const db = await getDatabase();
    const doctors = db.collection("doctors");
    const doctor = await doctors.findOne({ userId: user.id });
    if (!doctor) return jsonError("Doctor profile not found", 404);

    const now = new Date();
    if (category === "profile") {
      await doctors.updateOne(
        { userId: user.id },
        { $set: { imageUrl: "", imageDeleteUrl: null, imageStorage: null, imageStorageId: null, updatedAt: now } }
      );
      await deleteFromImgBB(doctor.imageDeleteUrl);
      if (doctor.imageStorage === "mongodb") {
        await deleteStoredImage(db, doctor.imageStorageId, user.id);
      }
    } else {
      const url = searchParams.get("url");
      if (!url) return jsonError("url is required for clinic images", 400);
      const target = (doctor.clinicImages || []).find((img) => img.url === url);
      if (!target) return jsonError("Clinic image not found", 404);
      await doctors.updateOne(
        { userId: user.id },
        {
          $pull: { clinicImages: { url } },
          $set: { updatedAt: now },
        }
      );
      await deleteFromImgBB(target.deleteUrl);
      if (target.storage === "mongodb") {
        await deleteStoredImage(db, target.storageId, user.id);
      }
    }

    await logAudit({
      actorId: user.id,
      actorRole: "operator",
      action: category === "profile" ? "doctor.profile_image.removed" : "doctor.clinic_image.removed",
      targetType: "doctor",
      targetId: doctor._id,
      details: { category },
    });

    const updated = await doctors.findOne({ userId: user.id });
    return jsonOk({
      imageUrl: updated.imageUrl || "",
      clinicImages: sanitizeClinicImages(updated.clinicImages),
    }, { message: "Image removed" });
  } catch (error) {
    console.error("Doctor image delete error:", error);
    return jsonError("Failed to remove image", 500);
  }
}
