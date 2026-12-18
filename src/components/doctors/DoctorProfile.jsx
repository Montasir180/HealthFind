"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  Star,
  MapPin,
  BriefcaseMedical,
  GraduationCap,
  Building2,
  BadgeCheck,
  CalendarDays,
  Clock,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

export default function DoctorProfile({ doctor }) {
  const [selectedDay, setSelectedDay] = useState(
    doctor.availableDays[0] || ""
  );

  const [selectedSlot, setSelectedSlot] = useState("");

  return (
    <main className="min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <section className="bg-[#E0F2FE] px-6 py-10 md:px-10">
        <div className="mx-auto max-w-[1200px]">
          <Link
            href="/doctors"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#123EAD] hover:underline"
          >
            <ArrowLeft size={17} />
            Back to Doctors
          </Link>

          <h1 className="text-3xl font-bold text-[#102A56] md:text-4xl">
            Doctor Profile
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            Learn more about your healthcare specialist.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-6 py-12 md:px-10">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">

          {/* Main Profile */}
          <div className="space-y-7">

            {/* Doctor Information */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
              <div className="flex flex-col gap-6 sm:flex-row">
                <div className="relative h-44 w-44 shrink-0 overflow-hidden rounded-2xl bg-[#E0F2FE]">
                  {doctor.image ? (
                    <Image
                      src={doctor.image}
                      alt={doctor.name}
                      fill
                      sizes="176px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-[#123EAD]">
                      {doctor.name.replace(/^Dr\.\s*/i, "").split(/\s+/).slice(0, 2).map((p) => p.charAt(0)).join("")}
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <div className="mb-3 inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#123EAD]">
                    <BadgeCheck size={14} />
                    Verified Doctor
                  </div>

                  <h2 className="text-2xl font-bold text-[#102A56] md:text-3xl">
                    {doctor.name}
                  </h2>

                  <p className="mt-2 font-medium text-[#123EAD]">
                    {doctor.specialty}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                    {doctor.rating ? (
                      <span className="flex items-center gap-2">
                        <Star
                          size={17}
                          className="fill-amber-400 text-amber-400"
                        />
                        {doctor.rating} ({doctor.reviews} reviews)
                      </span>
                    ) : (
                      <span className="text-slate-400">No ratings yet</span>
                    )}

                    <span className="flex items-center gap-2">
                      <BriefcaseMedical size={17} />
                      {doctor.experience} years experience
                    </span>
                  </div>

                  <div className="mt-5 flex items-center gap-2 text-sm text-slate-500">
                    <MapPin size={17} className="text-[#123EAD]" />
                    {doctor.location}
                  </div>
                </div>
              </div>
            </div>

            {/* About */}
            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <h3 className="text-xl font-bold text-[#102A56]">
                About Doctor
              </h3>

              <p className="mt-4 text-sm leading-8 text-slate-600">
                {doctor.about}
              </p>
            </div>

            {/* Qualifications */}
            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <h3 className="text-xl font-bold text-[#102A56]">
                Education & Qualifications
              </h3>

              <div className="mt-5 flex items-start gap-4">
                <div className="rounded-xl bg-blue-50 p-3 text-[#123EAD]">
                  <GraduationCap size={24} />
                </div>

                <div>
                  <p className="font-semibold text-slate-800">
                    Medical Qualifications
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {doctor.qualification}
                  </p>
                </div>
              </div>
            </div>

            {/* Hospital */}
            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <h3 className="text-xl font-bold text-[#102A56]">
                Hospital & Chamber
              </h3>

              <div className="mt-5 flex items-start gap-4">
                <div className="rounded-xl bg-blue-50 p-3 text-[#123EAD]">
                  <Building2 size={24} />
                </div>

                <div>
                  <p className="font-semibold text-slate-800">
                    {doctor.hospital}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {doctor.location}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Appointment Booking Sidebar */}
          <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg lg:sticky lg:top-28">
            <div className="border-b border-slate-100 pb-5">
              <p className="text-sm text-slate-500">
                Consultation Fee
              </p>

              <h2 className="mt-1 text-3xl font-bold text-[#123EAD]">
                {doctor.fee ? `৳${doctor.fee}` : "—"}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Per consultation
              </p>
            </div>

            {/* Available Days */}
            <div className="mt-6">
              <h3 className="flex items-center gap-2 font-semibold text-[#102A56]">
                <CalendarDays size={18} />
                Available Days
              </h3>

              <div className="mt-4 flex flex-wrap gap-2">
                {doctor.availableDays.map((day) => (
                  <button
                    key={day}
                    onClick={() => {
                      setSelectedDay(day);
                      setSelectedSlot("");
                    }}
                    className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                      selectedDay === day
                        ? "bg-[#123EAD] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-blue-50"
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            {/* Available Slots */}
            <div className="mt-7">
              <h3 className="flex items-center gap-2 font-semibold text-[#102A56]">
                <Clock size={18} />
                Available Time Slots
              </h3>

              <div className="mt-4 grid grid-cols-2 gap-2">
                {(doctor.slotsByDay?.[selectedDay] || []).map((slot) => (
                  <button
                    key={slot}
                    onClick={() => setSelectedSlot(slot)}
                    className={`rounded-lg border px-3 py-3 text-xs font-medium transition ${
                      selectedSlot === slot
                        ? "border-[#123EAD] bg-blue-50 text-[#123EAD]"
                        : "border-slate-200 text-slate-600 hover:border-[#123EAD]"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {/* Booking Button */}
            <Link
              href={
                selectedSlot
                  ? `/doctors/${doctor.id}/book?date=${encodeURIComponent(doctor.nextDateByDay?.[selectedDay] || "")}&slot=${encodeURIComponent(selectedSlot)}`
                  : "#"
              }
              onClick={(event) => {
                if (!selectedSlot) event.preventDefault();
              }}
              className={`mt-7 flex w-full items-center justify-center gap-2 rounded-xl py-4 text-sm font-semibold transition ${
                selectedSlot
                  ? "bg-[#123EAD] text-white hover:bg-[#102A56]"
                  : "cursor-not-allowed bg-slate-200 text-slate-400"
              }`}
            >
              Book Appointment
            </Link>

            <div className="mt-5 flex items-start gap-3 rounded-xl bg-blue-50 p-4">
              <ShieldCheck
                size={20}
                className="shrink-0 text-[#123EAD]"
              />

              <p className="text-xs leading-5 text-slate-600">
                Appointment availability and doctor credentials must be
                verified before booking.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}