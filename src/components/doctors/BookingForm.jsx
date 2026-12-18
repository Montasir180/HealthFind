"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  User,
  Mail,
  Phone,
  FileText,
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  Stethoscope,
} from "lucide-react";

export default function BookingForm({
  doctor,
  selectedDay,
  selectedSlot,
}) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    age: "",
    gender: "",
    reason: "",
  });

  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!selectedSlot) {
      setError("Please select an appointment time first.");
      return;
    }

    if (
      !formData.name ||
      !formData.email ||
      !formData.phone ||
      !formData.age ||
      !formData.gender
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (Number(formData.age) < 1 || Number(formData.age) > 120) {
      setError("Please enter a valid age.");
      return;
    }

    // Frontend demonstration only.
    // The actual API and database booking will be implemented later.
    console.log({
      doctorId: doctor.id,
      appointmentDay: selectedDay,
      appointmentTime: selectedSlot,
      patient: formData,
      consultationFee: doctor.fee,
    });

    setError(
      "Your form is valid! Database booking and payment integration are coming next."
    );
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <section className="bg-[#E0F2FE] px-6 py-10 md:px-10">
        <div className="mx-auto max-w-[1200px]">
          <Link
            href={`/doctors/${doctor.id}`}
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#123EAD] hover:underline"
          >
            <ArrowLeft size={17} />
            Back to Doctor Profile
          </Link>

          <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-sm font-medium text-[#123EAD]">
            <CalendarDays size={16} />
            Appointment Booking
          </div>

          <h1 className="mt-4 text-3xl font-bold text-[#102A56] md:text-4xl">
            Book Your Appointment
          </h1>

          <p className="mt-3 text-sm text-slate-600">
            Complete your details to continue with your appointment.
          </p>
        </div>
      </section>

      {/* Booking Content */}
      <section className="mx-auto max-w-[1200px] px-6 py-12 md:px-10">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">

          {/* Patient Form */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <div className="mb-8">
              <h2 className="text-xl font-bold text-[#102A56]">
                Patient Information
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Please provide accurate information for your appointment.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Full Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name *
                </label>

                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className="h-13 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm outline-none transition focus:border-[#123EAD] focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Email and Phone */}
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Email Address *
                  </label>

                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="example@email.com"
                      className="h-13 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm outline-none focus:border-[#123EAD]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Phone Number *
                  </label>

                  <div className="relative">
                    <Phone
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+880 1XXXXXXXXX"
                      className="h-13 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm outline-none focus:border-[#123EAD]"
                    />
                  </div>
                </div>
              </div>

              {/* Age and Gender */}
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Age *
                  </label>

                  <input
                    type="number"
                    name="age"
                    min="1"
                    max="120"
                    value={formData.age}
                    onChange={handleChange}
                    placeholder="Your age"
                    className="h-13 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-[#123EAD]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Gender *
                  </label>

                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="h-13 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-[#123EAD]"
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">
                      Prefer not to say
                    </option>
                  </select>
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Reason for Visit
                  <span className="ml-2 font-normal text-slate-400">
                    (Optional)
                  </span>
                </label>

                <div className="relative">
                  <FileText
                    size={18}
                    className="absolute left-4 top-4 text-slate-400"
                  />

                  <textarea
                    name="reason"
                    value={formData.reason}
                    onChange={handleChange}
                    rows={4}
                    maxLength={1000}
                    placeholder="Briefly describe the reason for your appointment..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-sm outline-none focus:border-[#123EAD]"
                  />
                </div>

                <p className="mt-1 text-right text-xs text-slate-400">
                  {formData.reason.length}/1000
                </p>
              </div>

              {/* Error / Status */}
              {error && (
                <div className="rounded-xl bg-blue-50 p-4 text-sm leading-6 text-[#123EAD]">
                  {error}
                </div>
              )}

              {/* Consent */}
              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
                <ShieldCheck
                  size={20}
                  className="mt-0.5 shrink-0 text-[#123EAD]"
                />

                <p className="text-xs leading-6 text-slate-500">
                  By continuing, you confirm that the information provided
                  is accurate and agree to the platform&apos;s appointment terms
                  and privacy policy.
                </p>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#123EAD] py-4 font-semibold text-white transition hover:bg-[#102A56]"
              >
                <CheckCircle2 size={19} />
                Continue to Booking
              </button>
            </form>
          </div>

          {/* Appointment Summary */}
          <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg lg:sticky lg:top-28">
            <h2 className="text-xl font-bold text-[#102A56]">
              Appointment Summary
            </h2>

            {/* Doctor */}
            <div className="mt-6 flex items-center gap-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#E0F2FE]">
                <Image
                  src={doctor.image}
                  alt={doctor.name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>

              <div>
                <h3 className="font-bold text-[#102A56]">
                  {doctor.name}
                </h3>

                <p className="mt-1 text-sm text-[#123EAD]">
                  {doctor.specialty}
                </p>
              </div>
            </div>

            <div className="my-6 space-y-5 border-y border-slate-100 py-6">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 text-slate-500">
                  <CalendarDays size={17} />
                  Appointment Day
                </span>

                <span className="font-semibold text-slate-800">
                  {selectedDay}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 text-slate-500">
                  <Clock size={17} />
                  Appointment Time
                </span>

                <span className="font-semibold text-slate-800">
                  {selectedSlot || "Not selected"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 text-slate-500">
                  <Stethoscope size={17} />
                  Department
                </span>

                <span className="font-semibold text-slate-800">
                  {doctor.department}
                </span>
              </div>
            </div>

            {/* Fee */}
            <div className="space-y-4">
              <div className="flex justify-between text-sm text-slate-500">
                <span>Consultation Fee</span>
                <span>৳{doctor.fee}</span>
              </div>

              <div className="flex justify-between text-sm text-slate-500">
                <span>Platform Fee</span>
                <span>৳0</span>
              </div>

              <div className="flex justify-between border-t border-slate-100 pt-4">
                <span className="font-bold text-[#102A56]">
                  Total Amount
                </span>

                <span className="text-xl font-bold text-[#123EAD]">
                  ৳{doctor.fee}
                </span>
              </div>
            </div>

            <div className="mt-7 rounded-xl bg-blue-50 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#123EAD]">
                <CreditCard size={18} />
                Secure Payment
              </div>

              <p className="mt-2 text-xs leading-5 text-slate-500">
                Payment gateway integration will be available after
                appointment confirmation.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}