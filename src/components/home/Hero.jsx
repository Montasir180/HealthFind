"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import {
  motion,
  AnimatePresence,
} from "framer-motion";

import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  ShieldCheck,
  Clock3,
  ChevronLeft,
  ChevronRight,
  Stethoscope,
  HeartPulse,
  Star,
} from "lucide-react";

// Doctor Images
const doctors = [
  {
    id: 1,
    name: "Dr. James Wilson",
    specialty: "Cardiologist",
    image: "/Smiling Doctor with Stethoscope.png",
    experience: "12+ Years Experience",
  },
  {
    id: 2,
    name: "Dr. Sarah Mitchell",
    specialty: "Neurologist",
    image: "/Smiling Doctor with Stethoscope 2.png",
    experience: "10+ Years Experience",
  },
  {
    id: 3,
    name: "Dr. Michael Anderson",
    specialty: "Dermatologist",
    image: "/Smiling Doctor with Stethoscope 3.png",
    experience: "15+ Years Experience",
  },
  {
    id: 4,
    name: "Dr. Emily Parker",
    specialty: "Pediatrician",
    image: "/Smiling Doctor with Stethoscope 4.png",
    experience: "8+ Years Experience",
  },
];

const stats = [
  {
    value: "24/7",
    label: "Patient Support",
  },
  {
    value: "100+",
    label: "Expert Doctors",
  },
  {
    value: "10K+",
    label: "Happy Patients",
  },
  {
    value: "98%",
    label: "Patient Satisfaction",
  },
];

export default function Hero() {
  const [activeDoctor, setActiveDoctor] = useState(0);

  // Automatically change doctor every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveDoctor((prev) => (prev + 1) % doctors.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const nextDoctor = () => {
    setActiveDoctor((prev) => (prev + 1) % doctors.length);
  };

  const previousDoctor = () => {
    setActiveDoctor(
      (prev) => (prev - 1 + doctors.length) % doctors.length
    );
  };

  const currentDoctor = doctors[activeDoctor];

  return (
    <section className="relative mx-auto max-w-[1440px] px-5 pb-10 pt-12 md:px-10 md:pt-16">

      {/* Main Hero Container */}
      <div className="relative overflow-hidden rounded-[30px] border border-white/70 bg-gradient-to-br from-white/75 via-[#F2F7FF]/90 to-[#E8F2FF]/80 px-6 pt-12 shadow-[0_20px_80px_rgba(37,99,235,0.07)] backdrop-blur-xl md:px-12 md:pt-16 lg:px-16">

        {/* Background Decorations */}
        <div className="pointer-events-none absolute -right-32 -top-32 h-[450px] w-[450px] rounded-full bg-blue-300/20 blur-[100px]" />

        <div className="pointer-events-none absolute -bottom-40 left-1/3 h-[400px] w-[400px] rounded-full bg-sky-300/20 blur-[100px]" />

        {/* Hero Content */}
        <div className="relative grid items-center gap-10 lg:grid-cols-2 lg:gap-4">

          {/* LEFT CONTENT */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="relative z-10 max-w-[620px] pb-6 lg:pb-16"
          >

            {/* Badge */}
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 py-2 shadow-sm">
              <span className="flex h-2 w-2 rounded-full bg-green-500" />

              <span className="text-xs font-semibold tracking-wide text-slate-600 sm:text-sm">
                Your Wellness, Our Top Priority
              </span>
            </div>

            {/* Heading */}
            <h1 className="text-[43px] font-bold leading-[1.12] tracking-[-2px] text-[#102A56] sm:text-5xl md:text-6xl lg:text-[68px]">

              Quality Care
              <br />

              For Your
              <span className="relative ml-2 inline-block text-[#2563EB]">
                Wellbeing

                <svg
                  className="absolute -bottom-2 left-0 w-full"
                  viewBox="0 0 250 12"
                  fill="none"
                >
                  <path
                    d="M3 8C65 1 170 1 247 7"
                    stroke="#38BDF8"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>

            </h1>

            {/* Description */}
            <p className="mt-7 max-w-[470px] text-sm leading-7 text-slate-500 md:text-base">
              Your health deserves the best care. Connect with verified
              specialists, book appointments effortlessly, and take
              control of your healthcare journey.
            </p>

            {/* Buttons */}
            <div className="mt-9 flex flex-wrap items-center gap-4">

              <Link
                href="/doctors"
                className="group flex items-center gap-3 rounded-full bg-[#2563EB] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-all duration-300 hover:-translate-y-1 hover:bg-[#123EAD] hover:shadow-xl"
              >
                <CalendarCheck size={18} />

                Book an Appointment

                <ArrowUpRight
                  size={17}
                  className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/services"
                className="group flex items-center gap-2 rounded-full px-5 py-4 text-sm font-semibold text-[#102A56] transition-all hover:text-[#2563EB]"
              >
                Our Services

                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

            </div>

            {/* Trust Indicators */}
            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">

              <div className="flex items-center gap-2">
                <ShieldCheck size={19} className="text-[#2563EB]" />

                <span className="text-xs font-medium text-slate-600">
                  Verified Specialists
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Clock3 size={19} className="text-[#2563EB]" />

                <span className="text-xs font-medium text-slate-600">
                  Easy Online Booking
                </span>
              </div>

            </div>

          </motion.div>

          {/* RIGHT DOCTOR SHOWCASE */}
          <div className="relative mx-auto flex h-[400px] w-full max-w-[520px] items-end justify-center sm:h-[480px] lg:h-[550px]">

            {/* Background Circle */}
            <div className="absolute bottom-8 left-1/2 h-[300px] w-[300px] -translate-x-1/2 rounded-full bg-gradient-to-br from-blue-100 to-sky-200/70 blur-[1px] sm:h-[390px] sm:w-[390px] lg:h-[430px] lg:w-[430px]" />

            <div className="absolute bottom-8 left-1/2 h-[260px] w-[260px] -translate-x-1/2 rounded-full border border-white/80 sm:h-[340px] sm:w-[340px] lg:h-[370px] lg:w-[370px]" />

            {/* Doctor Image */}
            <AnimatePresence mode="wait">

              <motion.div
                key={currentDoctor.id}
                initial={{
                  opacity: 0,
                  x: 45,
                  scale: 0.94,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                  scale: 1,
                }}
                exit={{
                  opacity: 0,
                  x: -45,
                  scale: 0.96,
                }}
                transition={{
                  duration: 0.7,
                  ease: "easeInOut",
                }}
                className="absolute inset-0 z-10"
              >

                <Image
                  src={currentDoctor.image}
                  alt={currentDoctor.name}
                  fill
                  priority={activeDoctor === 0}
                  sizes="(max-width: 768px) 100vw, 520px"
                  className="object-contain object-bottom"
                />

              </motion.div>

            </AnimatePresence>

            {/* Floating Doctor Information */}
            <AnimatePresence mode="wait">

              <motion.div
                key={currentDoctor.id + "-info"}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                className="absolute bottom-5 left-2 z-20 rounded-2xl border border-white/80 bg-white/90 p-3 shadow-xl shadow-blue-900/10 backdrop-blur-xl sm:bottom-8 sm:left-0 sm:p-4"
              >

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                    <Stethoscope size={21} />
                  </div>

                  <div>
                    <p className="text-xs font-bold text-[#102A56] sm:text-sm">
                      {currentDoctor.name}
                    </p>

                    <p className="mt-1 text-[10px] font-medium text-slate-500 sm:text-xs">
                      {currentDoctor.specialty}
                    </p>
                  </div>

                </div>

              </motion.div>

            </AnimatePresence>

            {/* Top Rating Badge */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute right-0 top-12 z-20 rounded-2xl border border-white/80 bg-white/90 p-3 shadow-xl shadow-blue-900/10 backdrop-blur-xl sm:right-2 sm:top-16 sm:p-4"
            >

              <div className="flex items-center gap-2">

                <div className="rounded-xl bg-amber-50 p-2 text-amber-500">
                  <Star size={19} fill="currentColor" />
                </div>

                <div>
                  <p className="text-sm font-bold text-[#102A56]">
                    4.9/5
                  </p>

                  <p className="text-[10px] text-slate-500">
                    Patient Rating
                  </p>
                </div>

              </div>

            </motion.div>

            {/* Carousel Controls */}
            <div className="absolute bottom-1 right-2 z-30 flex items-center gap-2 sm:bottom-5 sm:right-4">

              <button
                onClick={previousDoctor}
                aria-label="Previous doctor"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white bg-white/80 text-[#123EAD] shadow-md transition hover:bg-[#123EAD] hover:text-white"
              >
                <ChevronLeft size={19} />
              </button>

              <div className="flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-3 shadow-md backdrop-blur-lg">

                {doctors.map((doctor, index) => (
                  <button
                    key={doctor.id}
                    onClick={() => setActiveDoctor(index)}
                    aria-label={`Show ${doctor.name}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      activeDoctor === index
                        ? "w-6 bg-[#2563EB]"
                        : "w-1.5 bg-slate-300 hover:bg-blue-400"
                    }`}
                  />
                ))}

              </div>

              <button
                onClick={nextDoctor}
                aria-label="Next doctor"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white bg-white/80 text-[#123EAD] shadow-md transition hover:bg-[#123EAD] hover:text-white"
              >
                <ChevronRight size={19} />
              </button>

            </div>

          </div>

        </div>

        {/* STATISTICS PANEL */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative z-20 mx-auto mb-[-1px] mt-8 grid grid-cols-2 overflow-hidden rounded-t-[24px] border border-blue-100/80 bg-gradient-to-br from-[#E4F0FF] to-[#D8E9FF] shadow-[0_15px_35px_rgba(37,99,235,0.12)] sm:grid-cols-4"
        >

          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={`flex flex-col items-center justify-center px-3 py-7 text-center sm:py-8 ${
                index !== 3
                  ? "border-r border-blue-200/50"
                  : ""
              } ${
                index < 2
                  ? "border-b border-blue-200/50 sm:border-b-0"
                  : ""
              }`}
            >

              <span className="text-3xl font-light tracking-tight text-[#102A56] sm:text-4xl lg:text-[46px]">
                {stat.value}
              </span>

              <span className="mt-1 text-[11px] font-medium text-slate-600 sm:text-sm">
                {stat.label}
              </span>

            </div>
          ))}

        </motion.div>

      </div>

    </section>
  );
}