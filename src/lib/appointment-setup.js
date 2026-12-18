import { getDatabase } from "@/lib/db";

export async function setupAppointmentCollections() {
  const db = await getDatabase();

  const appointments = db.collection("appointments");
  const appointmentSlots = db.collection("appointmentSlots");

  await appointments.createIndex({
    patientId: 1,
    appointmentDate: -1,
  });

  await appointments.createIndex({
    doctorId: 1,
    appointmentDate: 1,
  });

  await appointments.createIndex({
    status: 1,
    createdAt: -1,
  });

  // Prevent duplicate bookings for the same doctor and slot.
  await appointmentSlots.createIndex(
    {
      doctorId: 1,
      appointmentDateKey: 1,
      startTime: 1,
    },
    {
      unique: true,
    }
  );

  return { appointments, appointmentSlots };
}