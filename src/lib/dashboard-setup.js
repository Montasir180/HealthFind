import { getDatabase } from "@/lib/db";

let indexesPromise = null;

/**
 * Idempotently ensures indexes for dashboard collections.
 * Safe to call on every request (result is memoised per process).
 */
export function ensureDashboardIndexes() {
  if (!indexesPromise) {
    indexesPromise = (async () => {
      const db = await getDatabase();

      await db.collection("prescriptions").createIndex({ patientId: 1, createdAt: -1 });
      await db.collection("prescriptions").createIndex({ doctorId: 1, createdAt: -1 });
      await db.collection("medicalRecords").createIndex({ patientId: 1, createdAt: -1 });
      await db
        .collection("favorites")
        .createIndex({ patientId: 1, doctorId: 1 }, { unique: true });
      await db
        .collection("departments")
        .createIndex({ clinicId: 1, name: 1 }, { unique: true });
      await db
        .collection("clinicDoctors")
        .createIndex({ clinicId: 1, doctorId: 1 }, { unique: true });
      await db.collection("clinicDoctors").createIndex({ doctorId: 1 });
      await db.collection("notifications").createIndex({ userId: 1, isRead: 1, createdAt: -1 });
      await db.collection("auditLogs").createIndex({ createdAt: -1 });
      await db.collection("reviews").createIndex({ doctorId: 1, isActive: 1, createdAt: -1 });
      await db.collection("patients").createIndex({ userId: 1 }, { unique: true });
      await db.collection("doctors").createIndex({ userId: 1 }, { unique: true });
      await db.collection("clinics").createIndex({ userId: 1 }, { unique: true });

      return db;
    })().catch((error) => {
      indexesPromise = null;
      throw error;
    });
  }

  return indexesPromise;
}
