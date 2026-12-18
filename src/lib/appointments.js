import { ObjectId } from "mongodb";

import { getDatabase } from "@/lib/db";

export const APPOINTMENT_STATUSES = [
  "pending",
  "confirmed",
  "finished",
  // Kept for historical appointments created before the status rename.
  "completed",
  "cancelled",
  "rejected",
];

export function appointmentStatusOf(appointment) {
  return appointment.appointmentStatus || appointment.status;
}

/**
 * Allowed status transitions and the actor role allowed to perform them.
 * actor: "patient" (appointment owner) or "doctor" (assigned doctor).
 */
export const APPOINTMENT_TRANSITIONS = {
  pending: { confirmed: "doctor", rejected: "doctor", cancelled: "patient" },
  confirmed: { finished: "doctor", cancelled: "patient", cancelledByDoctor: "doctor" },
  finished: {},
  completed: {},
  cancelled: {},
  rejected: {},
};

export function appointmentDateKeyOf(appointment) {
  if (appointment.appointmentDateKey) return appointment.appointmentDateKey;
  if (appointment.appointmentDate) {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(
      new Date(appointment.appointmentDate)
    );
  }
  return null;
}

/** Doctor userIds associated with a clinic (active associations only). */
export async function getClinicDoctorIds(clinicId) {
  const db = await getDatabase();
  const links = await db
    .collection("clinicDoctors")
    .find({ clinicId: String(clinicId), isActive: { $ne: false } })
    .toArray();
  return links.map((link) => link.doctorId);
}

/**
 * Base Mongo filter limiting appointments to what the given user may see.
 * Returns null when the role may not list appointments at all.
 */
export async function appointmentScopeFilter(user) {
  if (user.role === "patient") return { patientId: user.id };
  if (user.role === "admin") return {};
  if (user.role === "operator" && user.operatorType === "doctor") {
    return { doctorId: user.id };
  }
  if (user.role === "operator" && user.operatorType === "clinic") {
    const doctorIds = await getClinicDoctorIds(user.id);
    return {
      $or: [{ clinicId: user.id }, ...(doctorIds.length ? [{ doctorId: { $in: doctorIds } }] : [])],
    };
  }
  return null;
}

/** Enrich appointment docs with doctor/patient display names (no emails). */
export async function enrichAppointments(appointments) {
  if (!appointments.length) return appointments;
  const db = await getDatabase();
  const doctorIds = [...new Set(appointments.map((a) => a.doctorId).filter(Boolean))];
  const patientIds = [...new Set(appointments.map((a) => a.patientId).filter(Boolean))];

  const [doctors, patients] = await Promise.all([
    db
      .collection("doctors")
      .find({ userId: { $in: doctorIds } }, { projection: { userId: 1, name: 1, specialization: 1, hospitalName: 1 } })
      .toArray(),
    db
      .collection("user")
      .find({ _id: { $in: patientIds.flatMap((id) => [id, safeObjectId(id)].filter(Boolean)) } }, { projection: { name: 1 } })
      .toArray(),
  ]);

  const doctorByUserId = new Map(doctors.map((d) => [d.userId, d]));
  const patientNameById = new Map(patients.map((u) => [String(u._id), u.name]));

  return appointments.map((appointment) => {
    const doctor = doctorByUserId.get(appointment.doctorId);
    return {
      ...appointment,
      doctorName: doctor?.name || appointment.doctorName || "Doctor",
      doctorSpecialization: doctor?.specialization || "",
      doctorHospital: doctor?.hospitalName || "",
      patientName: patientNameById.get(String(appointment.patientId)) || appointment.patientName || "Patient",
    };
  });
}

function safeObjectId(value) {
  try {
    return new ObjectId(value);
  } catch {
    return null;
  }
}

export function serializeAppointment(appointment) {
  const appointmentStatus = appointmentStatusOf(appointment);
  const publicAppointment = { ...appointment };
  const checkoutInProgress = Boolean(
    publicAppointment.stripeCheckoutSessionId || publicAppointment.checkoutCreationToken
  );
  delete publicAppointment.stripeCheckoutSessionId;
  delete publicAppointment.stripeCheckoutIdempotencyKey;
  delete publicAppointment.stripePaymentIntentId;
  delete publicAppointment.checkoutCreationToken;
  delete publicAppointment.checkoutCreationExpiresAt;
  return {
    ...publicAppointment,
    _id: publicAppointment._id.toString(),
    appointmentStatus,
    appointmentDateKey: appointmentDateKeyOf(appointment),
    checkoutInProgress,
  };
}

/** Release the slot reservation held by an appointment, if any. */
export async function releaseAppointmentSlot(appointment) {
  const db = await getDatabase();
  const dateKey = appointmentDateKeyOf(appointment);
  const startTime = appointment.slot?.startTime;
  if (!dateKey || !startTime || !appointment.doctorId) return;
  await db.collection("appointmentSlots").deleteOne({
    doctorId: appointment.doctorId,
    appointmentDateKey: dateKey,
    startTime,
  });
}

/**
 * Server-side appointment listing with scope enforcement, filters and
 * pagination. Used by dashboard pages (server components).
 */
export async function listAppointments({ user, status, date, q, doctorId, patientId, clinicId, page = 1, limit = 20 }) {
  const scope = await appointmentScopeFilter(user);
  if (!scope) return { appointments: [], total: 0, totalPages: 1 };

  const db = await getDatabase();
  const filter = { ...scope };

  if (status && APPOINTMENT_STATUSES.includes(status)) filter.status = status;
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) filter.appointmentDateKey = date;
  if (doctorId && (user.role === "admin" || user.operatorType === "clinic")) {
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { doctorId }];
      delete filter.$or;
    } else {
      filter.doctorId = doctorId;
    }
  }
  if (clinicId && user.role === "admin") filter.clinicId = clinicId;
  if (patientId && user.role === "admin") filter.patientId = patientId;

  if (q?.trim()) {
    const regex = { $regex: q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    const [docMatches, patMatches] = await Promise.all([
      db.collection("doctors").find({ name: regex }, { projection: { userId: 1 } }).toArray(),
      db.collection("user").find({ name: regex }, { projection: { _id: 1 } }).toArray(),
    ]);
    const clauses = [];
    if (docMatches.length) clauses.push({ doctorId: { $in: docMatches.map((d) => d.userId) } });
    if (patMatches.length) clauses.push({ patientId: { $in: patMatches.map((u) => String(u._id)) } });
    filter.$and = [
      ...(filter.$and || []),
      clauses.length ? { $or: clauses } : { _id: { $exists: false } },
    ];
  }

  const skip = (page - 1) * limit;
  const collection = db.collection("appointments");
  const [items, total] = await Promise.all([
    collection.find(filter).sort({ appointmentDate: -1, createdAt: -1 }).skip(skip).limit(limit).toArray(),
    collection.countDocuments(filter),
  ]);

  return {
    appointments: (await enrichAppointments(items)).map(serializeAppointment),
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export function todayKey() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
}
