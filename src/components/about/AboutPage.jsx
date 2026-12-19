"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  Bot,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  Eye,
  HeartHandshake,
  HeartPulse,
  Lock,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  Target,
  Telescope,
} from "lucide-react";

const fadeUp = {
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.25 },
};

const heroPoints = [
  {
    icon: ShieldCheck,
    title: "Reviewed before publishing",
    description: "Qualifications and departments are checked by our verification team.",
  },
  {
    icon: CalendarCheck,
    title: "Appointments confirmed online",
    description: "Choose an open slot and get confirmation without phone calls.",
  },
  {
    icon: Lock,
    title: "Secure checkout",
    description: "Consultation fees are paid through a secure payment flow.",
  },
];

const aboutHighlights = [
  "Reviewed specialist profiles",
  "Fees and schedules shown up front",
  "Booking, payment and confirmation in one flow",
];

const reasons = [
  {
    icon: ShieldCheck,
    title: "Verified specialists",
    description:
      "Profiles are reviewed before they go live, so you are choosing from doctors whose qualifications and department have already been checked.",
    color: "#2563EB",
    bg: "#EFF6FF",
  },
  {
    icon: BadgeCheck,
    title: "Clear, comparable profiles",
    description:
      "Experience, consultation fees, chambers and schedules sit on a single profile, so comparing your options never takes a dozen browser tabs.",
    color: "#0891B2",
    bg: "#ECFEFF",
  },
  {
    icon: CalendarCheck,
    title: "Booking in a few taps",
    description:
      "Pick a specialist, choose an open slot and confirm it. No phone calls, and no waiting on hold to find out whether you got the appointment.",
    color: "#7C3AED",
    bg: "#F5F3FF",
  },
  {
    icon: CreditCard,
    title: "Secure online payment",
    description:
      "Where a consultation fee applies, payment runs through a secure checkout and the appointment is confirmed as soon as it succeeds.",
    color: "#16A34A",
    bg: "#F0FDF4",
  },
  {
    icon: Bot,
    title: "Guidance when you are unsure",
    description:
      "Describe what you are feeling and the AI assistant suggests departments and specialists, and tells you clearly when symptoms need urgent in-person care.",
    color: "#DB2777",
    bg: "#FDF2F8",
  },
  {
    icon: Stethoscope,
    title: "Tools for clinics as well",
    description:
      "Doctors and operators manage availability, appointments and patient queues in one dashboard, which is what keeps the schedules you see accurate.",
    color: "#EA580C",
    bg: "#FFF7ED",
  },
];

const values = [
  {
    id: "01",
    icon: HeartPulse,
    title: "Patients first",
    description:
      "Every decision starts with one question: does this help the patient reach the right care sooner?",
  },
  {
    id: "02",
    icon: ShieldCheck,
    title: "Integrity",
    description:
      "We say plainly what HealthFind does and does not do. We never promise a diagnosis, a treatment, or a medical outcome.",
  },
  {
    id: "03",
    icon: Eye,
    title: "Transparency",
    description:
      "Fees, availability and appointment status are shown before a patient commits to anything.",
  },
  {
    id: "04",
    icon: Lock,
    title: "Privacy",
    description:
      "Personal details and health conversations are treated as confidential, and we only ask for what the service actually needs.",
  },
  {
    id: "05",
    icon: Award,
    title: "Quality over quantity",
    description:
      "A shorter directory of reviewed specialists serves patients better than a long list of unverified profiles.",
  },
  {
    id: "06",
    icon: RefreshCw,
    title: "Continuous improvement",
    description:
      "Search, booking and support are refined around how patients and clinics actually use the platform.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] pb-4">

      {/* ================= PAGE HERO ================= */}
      <section className="relative mx-auto max-w-[1440px] px-5 pt-10 md:px-10 md:pt-14">
        <div className="relative overflow-hidden rounded-[30px] border border-white/70 bg-gradient-to-br from-white/75 via-[#F2F7FF]/90 to-[#E8F2FF]/80 px-6 py-14 shadow-[0_20px_80px_rgba(37,99,235,0.07)] backdrop-blur-xl md:px-12 md:py-20 lg:px-16">

          {/* Background Decorations */}
          <div className="pointer-events-none absolute -right-32 -top-32 h-[450px] w-[450px] rounded-full bg-blue-300/20 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-40 left-1/4 h-[400px] w-[400px] rounded-full bg-sky-300/20 blur-[100px]" />

          <div className="relative grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">

            {/* LEFT CONTENT */}
            <motion.div
              {...fadeUp}
              transition={{ duration: 0.7 }}
              className="max-w-[620px]"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#2563EB] shadow-sm">
                <HeartHandshake size={15} />
                About HealthFind
              </span>

              <h1 className="mt-6 text-3xl font-bold leading-[1.15] tracking-tight text-[#102A56] sm:text-4xl lg:text-5xl">
                Connecting patients with doctors they can{" "}
                <span className="text-[#2563EB]">trust</span>
              </h1>

              <p className="mt-6 text-sm leading-7 text-slate-500 md:text-base">
                HealthFind brings verified medical specialists, clear appointment
                information and online booking into one place, so you spend less
                time searching and more time getting the care you need.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  href="/doctors"
                  className="group flex items-center gap-2 rounded-full bg-[#123EAD] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-900/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#102A56]"
                >
                  Find a Doctor
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  href="/#ai-assistant"
                  className="flex items-center gap-2 rounded-full border border-[#123EAD]/20 bg-white px-6 py-3.5 text-sm font-bold text-[#123EAD] transition duration-300 hover:bg-blue-50"
                >
                  <Bot size={16} />
                  Ask the AI Assistant
                </Link>
              </div>
            </motion.div>

            {/* RIGHT SUMMARY CARD */}
            <motion.div
              {...fadeUp}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="relative"
            >
              <div className="relative rounded-[26px] border border-white bg-white/85 p-6 shadow-[0_25px_60px_rgba(16,42,86,0.10)] backdrop-blur-xl sm:p-8">

                <div className="flex items-center gap-3">
                  <div className="relative h-11 w-11 shrink-0">
                    <Image
                      src="/Glossy Blue Interlocking Cross Logo.png"
                      alt=""
                      fill
                      sizes="44px"
                      className="object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-base font-bold text-[#123EAD]">HealthFind</p>
                    <p className="truncate text-[11px] font-medium text-slate-500">
                      Verified care, simpler bookings
                    </p>
                  </div>
                  <span className="ml-auto shrink-0 rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#2563EB]">
                    About
                  </span>
                </div>

                <div className="mt-6 space-y-3">
                  {heroPoints.map((point) => {
                    const Icon = point.icon;

                    return (
                      <div
                        key={point.title}
                        className="flex gap-3 rounded-2xl border border-slate-100 bg-[#F8FAFC] p-4"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-[#2563EB]">
                          <Icon size={17} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-bold text-[#102A56]">
                            {point.title}
                          </p>
                          <p className="mt-1 text-xs leading-5 text-slate-500">
                            {point.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <Link
                  href="/doctors"
                  className="group mt-6 flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#123EAD] to-[#2563EB] px-5 py-4 text-sm font-bold text-white transition-all duration-300 hover:shadow-lg hover:shadow-blue-900/20"
                >
                  Browse specialists
                  <ArrowUpRight
                    size={17}
                    className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ================= ABOUT + MISSION / VISION ================= */}
      <section id="about" className="relative scroll-mt-28 bg-white py-20 md:py-24">
        <div className="mx-auto max-w-[1440px] px-5 md:px-10 lg:px-16">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">

            {/* LEFT: WHO WE ARE */}
            <motion.div {...fadeUp} transition={{ duration: 0.6 }}>
              <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                <BadgeCheck size={15} />
                Who We Are
              </span>

              <h2 className="mt-6 text-3xl font-bold leading-tight tracking-tight text-[#102A56] md:text-4xl">
                About <span className="text-[#2563EB]">HealthFind</span>
              </h2>

              <div className="mt-6 space-y-5 text-sm leading-7 text-slate-500 md:text-base">
                <p>
                  HealthFind is a healthcare discovery platform built to make
                  finding and booking the right specialist straightforward.
                  Patients search by department, location, experience and
                  consultation fee, read the profile, check the real schedule and
                  book, without the usual back-and-forth.
                </p>

                <p>
                  Every specialist profile is reviewed before it is published, and
                  it stays in the care of the clinic or operator who manages that
                  doctor&apos;s schedule. The qualifications, availability and fees
                  you see while deciding are the same ones that reach the
                  appointment.
                </p>

                <p>
                  From the first search to the confirmed booking, the platform
                  keeps one clear thread: what you need, who can help, and when you
                  can be seen.
                </p>
              </div>

              <ul className="mt-8 space-y-3">
                {aboutHighlights.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2
                      size={18}
                      className="mt-0.5 shrink-0 text-[#2563EB]"
                    />
                    <span className="text-sm font-medium text-slate-700">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* RIGHT: MISSION + VISION */}
            <div className="space-y-6">

              <motion.article
                {...fadeUp}
                transition={{ duration: 0.6, delay: 0.1 }}
                id="mission"
                className="scroll-mt-28 rounded-[26px] border border-blue-100 bg-gradient-to-br from-[#F0F6FF] to-white p-7 shadow-[0_18px_50px_rgba(37,99,235,0.07)] sm:p-9"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#123EAD] text-white shadow-lg shadow-blue-900/15">
                    <Target size={26} strokeWidth={1.8} />
                  </div>
                  <h3 className="text-xl font-bold text-[#102A56] sm:text-2xl">
                    Our Mission
                  </h3>
                </div>

                <p className="mt-6 text-sm leading-7 text-slate-600 md:text-base">
                  To make quality healthcare easier to reach by giving patients
                  clear, trustworthy information about specialists and a
                  straightforward way to book the care they need, at a time that
                  fits their life.
                </p>

                <div className="mt-6 border-t border-blue-100 pt-5 text-xs leading-6 text-slate-500">
                  Right information, right specialist, right time.
                </div>
              </motion.article>

              <motion.article
                {...fadeUp}
                transition={{ duration: 0.6, delay: 0.2 }}
                id="vision"
                className="scroll-mt-28 rounded-[26px] border border-slate-200/80 bg-white p-7 shadow-[0_18px_50px_rgba(16,42,86,0.06)] sm:p-9"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-[#2563EB]">
                    <Telescope size={26} strokeWidth={1.8} />
                  </div>
                  <h3 className="text-xl font-bold text-[#102A56] sm:text-2xl">
                    Our Vision
                  </h3>
                </div>

                <p className="mt-6 text-sm leading-7 text-slate-600 md:text-base">
                  A healthcare journey where nobody has to guess which doctor to
                  see or wait on hold to find an appointment, from the first
                  symptom to a confirmed consultation, with confidence at every
                  step.
                </p>

                <div className="mt-6 border-t border-slate-100 pt-5 text-xs leading-6 text-slate-500">
                  Care that is easier to reach for every patient.
                </div>
              </motion.article>

            </div>
          </div>
        </div>
      </section>

      {/* ================= WHY CHOOSE HEALTHFIND ================= */}
      <section id="why-healthfind" className="relative scroll-mt-28 overflow-hidden py-20 md:py-24">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[450px] w-[450px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-100/40 blur-[100px]" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 md:px-10 lg:px-16">

          <motion.div
            {...fadeUp}
            transition={{ duration: 0.6 }}
            className="mx-auto mb-14 max-w-[680px] text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#2563EB] shadow-sm">
              <CheckCircle2 size={15} />
              Why HealthFind
            </span>

            <h2 className="mt-6 text-3xl font-bold leading-tight tracking-tight text-[#102A56] md:text-4xl lg:text-5xl">
              Why Choose <span className="text-[#2563EB]">HealthFind</span>
            </h2>

            <p className="mx-auto mt-5 max-w-[560px] text-sm leading-7 text-slate-500 md:text-base">
              Finding a specialist should not take days of searching, calling and
              guessing. These are the things we work on getting right for every
              patient.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {reasons.map((reason, index) => {
              const Icon = reason.icon;

              return (
                <motion.article
                  key={reason.title}
                  {...fadeUp}
                  transition={{ duration: 0.55, delay: (index % 3) * 0.1 }}
                  className="group rounded-[26px] border border-slate-200/70 bg-white p-7 transition-all duration-500 hover:-translate-y-2 hover:border-blue-200 hover:shadow-[0_20px_50px_rgba(37,99,235,0.09)]"
                >
                  <div
                    className="flex h-[62px] w-[62px] items-center justify-center rounded-2xl transition-all duration-500 group-hover:rotate-6 group-hover:scale-110"
                    style={{ backgroundColor: reason.bg, color: reason.color }}
                  >
                    <Icon size={27} strokeWidth={1.7} />
                  </div>

                  <h3 className="mt-6 text-lg font-bold text-[#102A56] transition-colors duration-300 group-hover:text-[#2563EB]">
                    {reason.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {reason.description}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= CORE VALUES ================= */}
      <section id="core-values" className="relative scroll-mt-28 overflow-hidden bg-[#102A56] py-20 md:py-24">
        <div className="pointer-events-none absolute -left-40 top-0 h-[420px] w-[420px] rounded-full bg-blue-500/20 blur-[110px]" />
        <div className="pointer-events-none absolute -right-40 bottom-0 h-[420px] w-[420px] rounded-full bg-sky-400/20 blur-[110px]" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 md:px-10 lg:px-16">

          <motion.div
            {...fadeUp}
            transition={{ duration: 0.6 }}
            className="mx-auto mb-14 max-w-[640px] text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-200">
              <HeartHandshake size={15} />
              What We Stand For
            </span>

            <h2 className="mt-6 text-3xl font-bold leading-tight tracking-tight text-white md:text-4xl lg:text-5xl">
              Our <span className="text-blue-300">Core Values</span>
            </h2>

            <p className="mx-auto mt-5 max-w-[540px] text-sm leading-7 text-blue-100/80 md:text-base">
              The principles we return to whenever we design a feature, review a
              profile, or answer a patient&apos;s question.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((value, index) => {
              const Icon = value.icon;

              return (
                <motion.article
                  key={value.id}
                  {...fadeUp}
                  transition={{ duration: 0.55, delay: (index % 3) * 0.1 }}
                  className="rounded-[24px] border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition-all duration-500 hover:-translate-y-1.5 hover:border-blue-300/30 hover:bg-white/10 sm:p-7"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-blue-200">
                      <Icon size={22} strokeWidth={1.8} />
                    </div>
                    <span className="text-xs font-bold tracking-[0.2em] text-blue-300/70">
                      {value.id}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-white">
                    {value.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-blue-100/70">
                    {value.description}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-24 lg:px-16">
        <motion.div
          {...fadeUp}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-[25px] bg-gradient-to-r from-[#123EAD] to-[#2563EB] px-6 py-12 shadow-xl shadow-blue-900/10 md:px-14"
        >
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full border border-white/10" />

          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-[640px]">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white">
                <Stethoscope size={15} />
                Start here
              </span>

              <h2 className="mt-5 text-2xl font-bold leading-tight text-white md:text-3xl">
                Not sure which specialist you need?
              </h2>

              <p className="mt-3 text-sm leading-7 text-blue-100 md:text-base">
                Describe what you are feeling and let the AI assistant point you
                toward a department, or browse verified specialists and book at
                your own pace.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/doctors"
                className="group flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-[#123EAD] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                Find a Doctor
                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/#ai-assistant"
                className="flex items-center gap-2 rounded-full border border-white/40 px-6 py-3.5 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-white/10"
              >
                <Bot size={16} />
                Ask the AI Assistant
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

    </main>
  );
}
