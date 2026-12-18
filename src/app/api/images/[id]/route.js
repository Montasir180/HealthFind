import { connection } from "next/server";
import { ObjectId } from "mongodb";

import { getDatabase } from "@/lib/db";

/**
 * Public serving route for doctor profile/clinic images that are stored in
 * MongoDB (the fallback used when ImgBB rejects an upload). These images
 * are public by design (they appear on doctor listings), so no auth is
 * required — but the id is an unguessable ObjectId and expired/removed
 * images return 404 immediately once deleted.
 *
 * Sensitive documents (medical license, certificates) NEVER use this
 * route; they live in `doctorDocuments` behind owner/admin auth.
 */
export async function GET(_request, { params }) {
  await connection();
  const { id } = await params;
  if (!ObjectId.isValid(id)) {
    return new Response("Not found", { status: 404 });
  }

  const db = await getDatabase();
  const image = await db.collection("publicImages").findOne({ _id: new ObjectId(id) });
  if (!image) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(image.data.buffer, {
    status: 200,
    headers: {
      "Content-Type": image.mimeType || "application/octet-stream",
      "Content-Length": String(image.data.length()),
      "Cache-Control": "public, max-age=86400, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
