"use client";

import { motion } from "framer-motion";
import Link from "next/link";

import {
  Search,
  CalendarDays,
  CreditCard,
  Stethoscope,
  ArrowUpRight,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

const steps = [
  {
    id: "01",
    title: "Find Your Doctor",
    description:
      "Explore verified medical specialists by department, location, experience, and consultation fees.",
    icon: Search,
    color: "#2563EB",
    bg: "#EFF6FF",
  },
  {
    id: "02",
    title: "Choose Your Slot",
    description:
      "Check available schedules and select a consultation time that perfectly fits your routine.",
    icon: CalendarDays,
    color: "#0891B2",
    bg: "#ECFEFF",
  },
  {
    id: "03",
    title: "Secure Payment",
    description:
      "Confirm your appointment through our secure online payment system with instant verification.",
    icon: CreditCard,
    color: "#7C3AED",
    bg: "#F5F3FF",
  },
  {
    id: "04",
    title: "Get Consultation",
    description:
      "Meet your specialist online or in person and receive professional medical guidance.",
    icon: Stethoscope,
    color: "#16A34A",
    bg: "#F0FDF4",
  },
];

export default function HowItWorks() {
  return (
    <section className="relative mx-auto max-w-[1440px] overflow-hidden px-5 py-24 md:px-10 lg:px-16">

      {/* Background Decoration */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[450px] w-[450px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-100/40 blur-[100px]" />

      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative z-10 mx-auto mb-16 max-w-[650px] text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#2563EB] shadow-sm">
          <CheckCircle2 size={15} />
          Simple & Convenient
        </span>

        <h2 className="mt-6 text-3xl font-bold leading-tight tracking-tight text-[#102A56] md:text-4xl lg:text-5xl">
          Healthcare Made{" "}
          <span className="text-[#2563EB]">Simple</span>
        </h2>

        <p className="mx-auto mt-5 max-w-[520px] text-sm leading-7 text-slate-500 md:text-base">
          Getting the right medical care shouldn&apos;t be complicated.
          Follow four simple steps to connect with trusted specialists.
        </p>
      </motion.div>

      {/* Steps */}
      <div className="relative z-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

        {/* Connecting Line */}
        <div className="absolute left-[12%] right-[12%] top-[55px] hidden border-t-2 border-dashed border-blue-200 lg:block" />

        {steps.map((step, index) => {
          const Icon = step.icon;

          return (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.6,
                delay: index * 0.15,
              }}
              className="group relative rounded-[26px] border border-slate-200/70 bg-white p-7 transition-all duration-500 hover:-translate-y-2 hover:border-blue-200 hover:shadow-[0_20px_50px_rgba(37,99,235,0.09)]"
            >

              {/* Top Section */}
              <div className="relative flex items-center justify-between">

                {/* Icon */}
                <div
                  className="relative z-10 flex h-[68px] w-[68px] items-center justify-center rounded-2xl transition-all duration-500 group-hover:rotate-6 group-hover:scale-110"
                  style={{
                    backgroundColor: step.bg,
                    color: step.color,
                  }}
                >
                  <Icon size={30} strokeWidth={1.7} />
                </div>

                {/* Step Number */}
                <span className="text-4xl font-light tracking-tight text-slate-200 transition-colors duration-300 group-hover:text-blue-200">
                  {step.id}
                </span>

              </div>

              {/* Content */}
              <div className="mt-8">

                <h3 className="text-xl font-bold text-[#102A56] transition-colors group-hover:text-[#2563EB]">
                  {step.title}
                </h3>

                <p className="mt-4 min-h-[100px] text-sm leading-7 text-slate-500">
                  {step.description}
                </p>

              </div>

              {/* Bottom Indicator */}
              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">

                <span className="text-xs font-semibold text-slate-400">
                  STEP {step.id}
                </span>

                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300 group-hover:translate-x-1"
                  style={{
                    backgroundColor: step.bg,
                    color: step.color,
                  }}
                >
                  <ArrowUpRight size={18} />
                </div>

              </div>

            </motion.div>
          );
        })}

      </div>

      {/* Bottom Trust Banner */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="relative z-10 mt-12 flex flex-col items-center justify-between gap-6 overflow-hidden rounded-[25px] bg-gradient-to-r from-[#123EAD] to-[#2563EB] p-8 shadow-xl shadow-blue-900/10 md:flex-row md:px-12"
      >

        <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full border border-white/10" />

        <div className="relative flex items-center gap-4">

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-white">
            <ShieldCheck size={30} />
          </div>

          <div>
            <h3 className="text-lg font-bold text-white md:text-xl">
              Your Health, Our Priority
            </h3>

            <p className="mt-1 text-xs leading-6 text-blue-100 md:text-sm">
              Discover trusted specialists and take the first step towards better healthcare.
            </p>
          </div>

        </div>

        <Link
          href="/doctors"
          className="group relative flex shrink-0 items-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-[#123EAD] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
        >
          Find a Doctor

          <ArrowRight
            size={17}
            className="transition-transform group-hover:translate-x-1"
          />
        </Link>

      </motion.div>

    </section>
  );
}