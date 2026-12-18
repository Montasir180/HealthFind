"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  FileText,
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  Stethoscope,
  Loader2,
  LogIn,
} from "lucide-react";

export default function BookingForm({ doctor, dates = [], patient, initialDate = "", initialSlot = "" }) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [selectedDateKey, setSelectedDateKey] = useState(
    dates.some((d) => d.dateKey === initialDate) ? initialDate : dates[0]?.dateKey || ""
  );
  const [selectedSlot, setSelectedSlot] = useState(initialSlot || "");

  const selectedDate = dates.find((d) => d.dateKey === selectedDateKey);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!patient) {
      setError("Please sign in with a patient account to book this appointment.");
      return;
    }
    if (!selectedDateKey || !selectedSlot) {
      setError("Please select an appointment date and time first.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId: doctor.id,
          appointmentDate: selectedDateKey,
          startTime: selectedSlot,
          reason: reason.trim(),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || "Failed to book appointment");
      }
      toast.success("Appointment booked successfully");
      router.push("/dashboard/patient/appointments");
      router.refresh();
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC]">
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
            Choose an available date and time to continue.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-6 py-12 md:px-10">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <div className="mb-8">
              <h2 className="text-xl font-bold text-[#102A56]">Appointment Details</h2>
            </div>

            {!patient ? (
              <div className="rounded-2xl border border-blue-100 bg-blue-50 p-6 text-center">
                <p className="font-semibold text-[#102A56]">Sign in to book</p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Appointments are linked to your patient account so you can manage them in your dashboard.
                  Please sign in (or create a patient account) to continue.
                </p>
                <Link
                  href={`/sign-in?redirect=/doctors/${doctor.id}/book`}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#123EAD] px-5 py-3 text-sm font-semibold text-white hover:bg-[#102A56]"
                >
                  <LogIn size={17} />
                  Sign In to Book
                </Link>
              </div>
            ) : dates.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center">
                <p className="font-semibold text-slate-700">No available dates in the next 14 days</p>
                <p className="mt-2 text-sm text-slate-400">
                  This doctor has not published availability for upcoming dates, or all slots are booked.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
                  Booking as <span className="font-semibold text-slate-800">{patient.name}</span> ({patient.email})
                </div>

                <div>
                  <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <CalendarDays size={16} className="text-[#123EAD]" /> Select Date *
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {dates.map((date) => (
                      <button
                        key={date.dateKey}
                        type="button"
                        onClick={() => {
                          setSelectedDateKey(date.dateKey);
                          setSelectedSlot("");
                        }}
                        className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                          selectedDateKey === date.dateKey
                            ? "bg-[#123EAD] text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-blue-50"
                        }`}
                      >
                        {date.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <Clock size={16} className="text-[#123EAD]" /> Select Time *
                  </p>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {(selectedDate?.slots || []).map((slot) => (
                      <button
                        key={slot}
                        type="button"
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
                  {selectedDate && selectedDate.slots.length === 0 && (
                    <p className="mt-2 text-sm text-slate-400">No slots left on this date.</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reason" className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <FileText size={16} className="text-[#123EAD]" />
                    Reason for Visit <span className="font-normal text-slate-400">(Optional)</span>
                  </label>
                  <textarea
                    id="reason"
                    name="reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value.slice(0, 1000))}
                    rows={4}
                    maxLength={1000}
                    placeholder="Briefly describe the reason for your appointment..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-[#123EAD] focus:ring-2 focus:ring-blue-100"
                  />
                  <p className="mt-1 text-right text-xs text-slate-400">{reason.length}/1000</p>
                </div>

                {error && (
                  <div className="rounded-xl bg-red-50 p-4 text-sm leading-6 text-red-600">{error}</div>
                )}

                <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
                  <ShieldCheck size={20} className="mt-0.5 shrink-0 text-[#123EAD]" />
                  <p className="text-xs leading-6 text-slate-500">
                    By booking, you confirm the details are accurate and agree to HealthFind&apos;s appointment
                    terms. Your request starts as <strong>Pending</strong> until the doctor confirms it; you can
                    cancel pending or confirmed appointments from your dashboard.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !selectedSlot}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#123EAD] py-4 font-semibold text-white transition hover:bg-[#102A56] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? <Loader2 size={19} className="animate-spin" /> : <CheckCircle2 size={19} />}
                  {submitting ? "Booking..." : "Confirm Booking"}
                </button>
              </form>
            )}
          </div>

          <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg lg:sticky lg:top-28">
            <h2 className="text-xl font-bold text-[#102A56]">Appointment Summary</h2>

            <div className="mt-6 flex items-center gap-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#E0F2FE]">
                {doctor.image ? (
                  <Image src={doctor.image} alt={doctor.name} fill sizes="64px" className="object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-lg font-bold text-[#123EAD]">
                    {doctor.name.replace(/^Dr\.\s*/i, "").split(/\s+/).slice(0, 2).map((p) => p.charAt(0)).join("")}
                  </div>
                )}
              </div>

              <div>
                <h3 className="font-bold text-[#102A56]">{doctor.name}</h3>
                <p className="mt-1 text-sm text-[#123EAD]">{doctor.specialty}</p>
              </div>
            </div>

            <div className="my-6 space-y-5 border-y border-slate-100 py-6">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 text-slate-500">
                  <CalendarDays size={17} />
                  Date
                </span>
                <span className="font-semibold text-slate-800">{selectedDate?.label || "Not selected"}</span>
              </div>

              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 text-slate-500">
                  <Clock size={17} />
                  Appointment Time
                </span>
                <span className="font-semibold text-slate-800">{selectedSlot || "Not selected"}</span>
              </div>

              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 text-slate-500">
                  <Stethoscope size={17} />
                  Department
                </span>
                <span className="font-semibold text-slate-800">{doctor.department}</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between text-sm text-slate-500">
                <span>Consultation Fee</span>
                <span>{doctor.fee ? `৳${doctor.fee}` : "Paid at chamber"}</span>
              </div>

              <div className="flex justify-between text-sm text-slate-500">
                <span>Platform Fee</span>
                <span>৳0</span>
              </div>

              <div className="flex justify-between border-t border-slate-100 pt-4">
                <span className="font-bold text-[#102A56]">Total Amount</span>
                <span className="text-xl font-bold text-[#123EAD]">{doctor.fee ? `৳${doctor.fee}` : "—"}</span>
              </div>
            </div>

            <div className="mt-7 rounded-xl bg-blue-50 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#123EAD]">
                <CreditCard size={18} />
                Payment
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Your appointment starts as pending. Once the doctor confirms it, you can pay securely online
                from your appointments dashboard.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
