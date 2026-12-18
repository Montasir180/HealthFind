import { connection } from "next/server";

import { requireApiRole, jsonOk, jsonError } from "@/lib/api";
import { getDatabase } from "@/lib/db";

function serialize(profile, type) {
  return {
    ...profile,
    _id: profile._id.toString(),
    type,
  };
}

export async function GET() {
  await connection();
  const { response } = await requireApiRole(["admin"]);
  if (response) return response;

  try {
    const db = await getDatabase();
    const [doctors, clinics] = await Promise.all([
      db.collection("doctors").find({ verificationStatus: "pending" }).sort({ createdAt: -1 }).limit(100).toArray(),
      db.collection("clinics").find({ verificationStatus: "pending" }).sort({ createdAt: -1 }).limit(100).toArray(),
    ]);

    return jsonOk({
      doctors: doctors.map((d) => serialize(d, "doctor")),
      clinics: clinics.map((c) => serialize(c, "clinic")),
    });
  } catch (error) {
    console.error("Admin verifications GET error:", error);
    return jsonError("Failed to load verifications", 500);
  }
}
