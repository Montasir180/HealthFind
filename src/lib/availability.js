import { getDatabase } from "@/lib/db";

export async function getAvailabilityCollection() {
  const db = await getDatabase();

  const collection = db.collection("availability");

  await collection.createIndex(
    { doctorId: 1, dayOfWeek: 1 },
    { unique: true }
  );

  return collection;
}