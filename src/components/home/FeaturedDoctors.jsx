"use client";

import Image from "next/image";
import Link from "next/link";

import { motion } from "framer-motion";

import {
  Star,
  BadgeCheck,
  ArrowUpRight,
  Clock3,
  CalendarDays,
  Stethoscope,
  MoveRight,
} from "lucide-react";

export default function FeaturedDoctors({ doctors = [] }) {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-24 md:px-10 lg:px-16">

      {/* Section Heading */}
      <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">

        <div>
          <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            <Stethoscope size={15} />
            Meet Our Specialists
          </span>

          <h2 className="max-w-[600px] text-3xl font-bold leading-tight tracking-tight text-[#102A56] md:text-4xl lg:text-5xl">
            Our Featured{" "}
            <span className="text-[#2563EB]">Medical Experts</span>
          </h2>

          <p className="mt-4 max-w-[520px] text-sm leading-7 text-slate-500 md:text-base">
            Meet our experienced and verified medical professionals
            committed to providing exceptional healthcare.
          </p>
        </div>

        <Link
          href="/doctors"
          className="group inline-flex items-center gap-2 text-sm font-bold text-[#123EAD] transition hover:text-sky-500"
        >
          View All Doctors

          <MoveRight
            size={19}
            className="transition-transform group-hover:translate-x-1"
          />
        </Link>

      </div>

      {/* Doctor Cards */}
      {doctors.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-400">
          Verified doctors will be featured here once they are approved on HealthFind.
        </p>
      ) : null}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

        {doctors.map((doctor, index) => (

          <motion.div
            key={doctor.id}
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.5,
              delay: index * 0.1,
            }}
            className="group overflow-hidden rounded-[25px] border border-slate-200/70 bg-white transition-all duration-500 hover:-translate-y-2 hover:border-blue-200 hover:shadow-[0_20px_50px_rgba(37,99,235,0.10)]"
          >

            {/* Doctor Image */}
            <div className="relative mx-3 mt-3 h-[250px] overflow-hidden rounded-[20px] bg-gradient-to-br from-[#E7F1FF] to-[#D5E8FF]">

              {doctor.image ? (
                <Image
                  src={doctor.image}
                  alt={doctor.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className="object-contain object-bottom p-2 transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-6xl font-bold text-[#123EAD]">
                  {doctor.name.replace(/^Dr\.\s*/i, "").split(/\s+/).slice(0, 2).map((p) => p.charAt(0)).join("")}
                </div>
              )}

              {/* Verified Badge */}
              <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-[10px] font-bold text-[#123EAD] shadow-sm backdrop-blur-md">
                <BadgeCheck size={14} className="text-blue-600" />
                Verified
              </div>

              {/* Availability */}
              <div className={`absolute right-3 top-3 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold shadow-sm backdrop-blur-md ${
                doctor.available
                  ? "bg-green-50/95 text-green-700"
                  : "bg-amber-50/95 text-amber-700"
              }`}>
                <span className={`h-1.5 w-1.5 rounded-full ${
                  doctor.available ? "bg-green-500" : "bg-amber-500"
                }`} />

                {doctor.available ? "Available" : "Fully Booked"}
              </div>

            </div>

            {/* Doctor Details */}
            <div className="p-5">

              <div className="flex items-center justify-between gap-2">

                <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-[11px] font-semibold text-[#2563EB]">
                  {doctor.specialty}
                </span>

                {doctor.rating ? (
                  <div className="flex items-center gap-1 text-xs font-bold text-slate-700">
                    <Star
                      size={14}
                      fill="#FBBF24"
                      className="text-amber-400"
                    />

                    {doctor.rating}

                    <span className="font-normal text-slate-400">
                      ({doctor.reviews})
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400">No ratings yet</span>
                )}

              </div>

              <h3 className="mt-4 text-lg font-bold text-[#102A56] transition-colors group-hover:text-[#2563EB]">
                {doctor.name}
              </h3>

              <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                <Clock3 size={14} />
                {doctor.experience}
              </div>

              {/* Divider */}
              <div className="my-5 border-t border-slate-100" />

              {/* Fee and Booking */}
              <div className="flex items-center justify-between gap-2">

                <div>
                  <p className="text-[10px] font-medium text-slate-400">
                    Consultation Fee
                  </p>

                  <p className="mt-1 text-lg font-bold text-[#102A56]">
                    {doctor.fee ? `৳${doctor.fee}` : "—"}
                  </p>
                </div>

                <Link
                  href={`/doctors/${doctor.id}`}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#123EAD] text-white transition-all duration-300 hover:rotate-45 hover:bg-[#38BDF8]"
                  aria-label={`View ${doctor.name}`}
                >
                  <ArrowUpRight size={20} />
                </Link>

              </div>

              {/* Appointment Button */}
              <Link
                href={
                  doctor.available
                    ? `/doctors/${doctor.id}/book`
                    : "/doctors"
                }
                className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold transition-all duration-300 ${
                  doctor.available
                    ? "bg-[#123EAD] text-white hover:bg-[#102A56]"
                    : "cursor-not-allowed bg-slate-100 text-slate-400"
                }`}
                aria-disabled={!doctor.available}
                onClick={(e) => {
                  if (!doctor.available) e.preventDefault();
                }}
              >
                <CalendarDays size={15} />

                {doctor.available ? "Book Appointment" : "Currently Unavailable"}
              </Link>

            </div>

          </motion.div>

        ))}

      </div>

    </section>
  );
}