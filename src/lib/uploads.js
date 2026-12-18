/**
 * Server-side upload configuration + validation shared by the doctor image
 * routes. Never import this from a client component (it references no
 * secrets itself, but validation here is authoritative — client checks are
 * only for UX).
 */

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export const ALLOWED_IMAGE_TYPES = {
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
};

export const PUBLIC_IMAGE_CATEGORIES = ["profile", "clinic"];
export const PRIVATE_DOCUMENT_KINDS = ["license", "certificate"];
export const MAX_CLINIC_IMAGES = 10;
export const MAX_CERTIFICATES = 10;

/** Sniff the real image type from magic bytes; returns a MIME type or null. */
export function sniffImageMime(buffer) {
  if (!buffer || buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47 &&
    buffer[4] === 0x0d && buffer[5] === 0x0a && buffer[6] === 0x1a && buffer[7] === 0x0a
  ) {
    return "image/png";
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

/**
 * Validate an uploaded File (from formData). Returns { ok, message } or
 * { ok: true, mimeType, buffer }. Checks size, declared MIME, extension,
 * AND magic bytes (declared MIME alone is spoofable).
 */
export async function validateImageFile(file) {
  if (!file || typeof file === "string") return { ok: false, message: "No file received" };
  if (file.size === 0) return { ok: false, message: "File is empty" };
  if (file.size > MAX_FILE_SIZE) return { ok: false, message: "File exceeds the 5MB limit" };
  if (!ALLOWED_IMAGE_TYPES[file.type]) {
    return { ok: false, message: "Only JPG, JPEG, PNG or WEBP images are allowed" };
  }
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  if (!ALLOWED_IMAGE_TYPES[file.type].includes(ext)) {
    return { ok: false, message: "File extension does not match its type" };
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  const sniffed = sniffImageMime(buffer);
  if (!sniffed) return { ok: false, message: "File is not a valid image" };
  if (sniffed !== file.type) return { ok: false, message: "File content does not match its declared type" };
  return { ok: true, mimeType: sniffed, buffer };
}

/** Remove ImgBB delete URLs before sending doctor data to any client. */
export function sanitizeClinicImages(images = []) {
  return (images || []).map((img) => ({
    url: img.url,
    name: img.name || "",
    uploadedAt: img.uploadedAt || null,
  }));
}
