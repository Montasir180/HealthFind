import { io } from "next/cache";

import { getDatabase } from "@/lib/db";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const PUBLIC_FIELDS = {
  userId: 1,
  name: 1,
  specialization: 1,
  qualification: 1,
  experience: 1,
  hospitalName: 1,
  consultationFee: 1,
  imageUrl: 1,
  about: 1,
  location: 1,
};

function todayWeekdayName() {
  return new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Dhaka", weekday: "long" }).format(new Date());
}

function mapDoctor(doc, availabilityByDay = {}, ratingInfo = null) {
  const availableDays = Object.keys(availabilityByDay).filter(
    (day) => availabilityByDay[day]?.isActive !== false && availabilityByDay[day]?.slots?.length
  );
  const specialty = doc.specialization || "Doctor";
  return {
    id: doc.userId,
    userId: doc.userId,
    name: doc.name,
    specialty,
    department: specialty,
    specialization: specialty,
    qualification: doc.qualification || "",
    experience: doc.experience || 0,
    hospital: doc.hospitalName || "",
    location: doc.location || doc.hospitalName || "",
    fee: doc.consultationFee || 0,
    consultationFee: doc.consultationFee || 0,
    rating: ratingInfo?.average ?? null,
    reviews: ratingInfo?.count ?? 0,
    image: doc.imageUrl || null,
    about:
      doc.about ||
      `${doc.name} is a ${specialty} practicing at ${doc.hospitalName || "HealthFind"}${doc.experience ? ` with ${doc.experience} years of experience` : ""}.`,
    availableDays,
    slotsByDay: Object.fromEntries(
      Object.entries(availabilityByDay)
        .filter(([, row]) => row?.isActive !== false)
        .map(([day, row]) => [day, (row.slots || []).filter((s) => s.isActive !== false).map((s) => s.startTime)])
    ),
    available: availableDays.includes(todayWeekdayName()),
  };
}

async function ratingMapFor(db, doctorIds) {
  const map = new Map();
  if (!doctorIds.length) return map;
  const rows = await db
    .collection("reviews")
    .aggregate([
      { $match: { doctorId: { $in: doctorIds }, isActive: { $ne: false } } },
      { $group: { _id: "$doctorId", average: { $avg: "$rating" }, count: { $sum: 1 } } },
    ])
    .toArray();
  for (const row of rows) {
    map.set(row._id, { average: Math.round(row.average * 10) / 10, count: row.count });
  }
  return map;
}

async function availabilityMapFor(db, doctorIds) {
  if (!doctorIds.length) return new Map();
  const rows = await db
    .collection("availability")
    .find({ doctorId: { $in: doctorIds }, isActive: true })
    .toArray();
  const map = new Map();
  for (const docId of doctorIds) map.set(docId, {});
  for (const row of rows) {
    if (!map.has(row.doctorId)) map.set(row.doctorId, {});
    map.get(row.doctorId)[row.dayOfWeek] = row;
  }
  return map;
}

export async function getApprovedDoctors() {
  await io();
  const db = await getDatabase();
  const doctors = await db
    .collection("doctors")
    .find(
      { verificationStatus: "approved", isActive: true },
      { projection: PUBLIC_FIELDS }
    )
    .sort({ name: 1 })
    .toArray();

  const ids = doctors.map((d) => d.userId);
  const [availability, ratings] = await Promise.all([availabilityMapFor(db, ids), ratingMapFor(db, ids)]);
  return doctors.map((doc) => mapDoctor(doc, availability.get(doc.userId) || {}, ratings.get(doc.userId)));
}

export async function getApprovedDoctor(userId) {
  await io();
  const db = await getDatabase();
  const doc = await db.collection("doctors").findOne(
    { userId, verificationStatus: "approved", isActive: true },
    { projection: PUBLIC_FIELDS }
  );
  if (!doc) return null;

  const [availability, ratings] = await Promise.all([availabilityMapFor(db, [userId]), ratingMapFor(db, [userId])]);
  return mapDoctor(doc, availability.get(userId) || {}, ratings.get(userId));
}

/**
 * Next 14 days with bookable slots for a doctor: weekly availability
 * minus slots already reserved in appointmentSlots.
 */
export async function getBookableDates(userId, days = 14) {
  await io();
  const db = await getDatabase();
  const rows = await db
    .collection("availability")
    .find({ doctorId: userId, isActive: true })
    .toArray();
  const byDay = new Map(rows.map((r) => [r.dayOfWeek, r]));

  const dateKeys = [];
  for (let i = 0; i < days; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    dateKeys.push(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(d));
  }

  const booked = await db
    .collection("appointmentSlots")
    .find({ doctorId: userId, appointmentDateKey: { $in: dateKeys } }, { projection: { appointmentDateKey: 1, startTime: 1 } })
    .toArray();
  const bookedSet = new Set(booked.map((b) => `${b.appointmentDateKey}|${b.startTime}`));

  const nowTime = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
  const todayKey = dateKeys[0];

  const result = [];
  for (let i = 0; i < days; i++) {
    const key = dateKeys[i];
    const dateObj = new Date(`${key}T00:00:00+06:00`);
    const dayName = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Dhaka", weekday: "long" }).format(dateObj);
    const row = byDay.get(dayName);
    if (!row?.slots?.length) continue;

    const slots = row.slots
      .filter((s) => s.isActive !== false)
      .map((s) => s.startTime)
      .filter((startTime) => !bookedSet.has(`${key}|${startTime}`))
      .filter((startTime) => !(key === todayKey && startTime <= nowTime));

    if (!slots.length) continue;
    result.push({
      dateKey: key,
      dayName,
      label: dateObj.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }),
      slots,
    });
  }
  return result;
}

/** Next date key (within 14 days) for a weekday name, or null. */
export function nextDateKeyForWeekday(bookableDates, dayName) {
  return bookableDates.find((d) => d.dayName === dayName)?.dateKey || null;
}

export { WEEKDAYS };
