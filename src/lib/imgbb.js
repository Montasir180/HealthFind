/**
 * Server-only ImgBB upload helper. The API key is read from the
 * IMGBB_API_KEY environment variable and must never reach the browser:
 * this module is only imported by API route handlers.
 */

async function uploadOnce(apiKey, buffer, { name, mimeType }) {
  const form = new FormData();
  // Send the raw binary as a file part (the base64-string form is rejected
  // by ImgBB in some runtimes with "Internal upload error").
  const file = new Blob([buffer], { type: mimeType || "application/octet-stream" });
  form.append("image", file, name ? String(name).slice(0, 200) : "image");

  return fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
    method: "POST",
    body: form,
  });
}

export async function uploadToImgBB(buffer, { name, mimeType } = {}) {
  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) {
    const err = new Error("Image uploads are not configured on the server");
    err.code = "IMGBB_NOT_CONFIGURED";
    throw err;
  }

  // ImgBB occasionally returns transient 400/111 "Internal upload error";
  // retry once after a short pause before giving up (callers may fall back
  // to MongoDB storage — see /api/operator/profile/image).
  let res = await uploadOnce(apiKey, buffer, { name, mimeType });
  if (!res.ok) {
    await new Promise((r) => setTimeout(r, 800));
    res = await uploadOnce(apiKey, buffer, { name, mimeType });
  }

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  const url = payload?.data?.url;
  if (!res.ok || !url || typeof url !== "string" || !url.startsWith("https://")) {
    const err = new Error(payload?.error?.message || "ImgBB upload failed");
    err.code = "IMGBB_UPLOAD_FAILED";
    err.status = res.status;
    throw err;
  }

  return {
    url,
    // Stored server-side only (never sent to clients) so the doctor can
    // later ask ImgBB to delete the image. May be undefined.
    deleteUrl: payload.data.delete_url || null,
    displayUrl: payload.data.display_url || url,
    mimeType: mimeType || payload.data.image?.mime || null,
  };
}

/** Best-effort deletion on ImgBB. Never throws. */
export async function deleteFromImgBB(deleteUrl) {
  if (!deleteUrl || typeof deleteUrl !== "string") return;
  try {
    const parsed = new URL(deleteUrl);
    if (parsed.protocol !== "https:") return;
    await fetch(parsed.toString(), { method: "GET" });
  } catch {
    // Removal from our database is the source of truth; ignore failures.
  }
}
