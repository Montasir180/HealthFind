"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

import {
  Users,
  Stethoscope,
  HeartHandshake,
  CalendarCheck,
  Star,
  Quote,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

const stats = [
  {
    id: 1,
    value: 10000,
    suffix: "+",
    label: "Happy Patients",
    icon: Users,
  },
  {
    id: 2,
    value: 100,
    suffix: "+",
    label: "Expert Doctors",
    icon: Stethoscope,
  },
  {
    id: 3,
    value: 25000,
    suffix: "+",
    label: "Appointments",
    icon: CalendarCheck,
  },
  {
    id: 4,
    value: 98,
    suffix: "%",
    label: "Patient Satisfaction",
    icon: HeartHandshake,
  },
];

const testimonials = [
  {
    id: 1,
    name: "Sarah Ahmed",
    role: "Patient",
    location: "Dhaka, Bangladesh",
    rating: 5,
    review:
      "HealthFind made finding the right specialist incredibly easy. The booking process was smooth, and I could choose a convenient appointment time without any hassle.",
    initials: "SA",
  },
  {
    id: 2,
    name: "Rahim Hasan",
    role: "Patient",
    location: "Chattogram, Bangladesh",
    rating: 5,
    review:
      "The platform is very easy to navigate. I found a specialist quickly, checked the consultation fee, and booked my appointment within minutes.",
    initials: "RH",
  },
  {
    id: 3,
    name: "Nusrat Jahan",
    role: "Patient",
    location: "Sylhet, Bangladesh",
    rating: 5,
    review:
      "I really appreciate how organized everything is. Having doctor profiles, appointment schedules, and consultation information in one place is helpful.",
    initials: "NJ",
  },
];

function Counter({ value, suffix }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;

    const duration = 1800;
    const increment = value / (duration / 20);

    const timer = setInterval(() => {
      start += increment;

      if (start >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 20);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <span>
      {count.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}

export default function TrustSection() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActive((prev) => (prev + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const next = () => {
    setActive((prev) => (prev + 1) % testimonials.length);
  };

  const previous = () => {
    setActive(
      (prev) => (prev - 1 + testimonials.length) % testimonials.length
    );
  };

  const testimonial = testimonials[active];

  return (
    <section className="relative overflow-hidden bg-white py-24">

      <div className="mx-auto max-w-[1440px] px-5 md:px-10 lg:px-16">

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-16 max-w-[650px] text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            <ShieldCheck size={15} />
            Trust & Excellence
          </span>

          <h2 className="mt-6 text-3xl font-bold tracking-tight text-[#102A56] md:text-4xl lg:text-5xl">
            Healthcare Built on{" "}
            <span className="text-[#2563EB]">Trust</span>
          </h2>

          <p className="mt-5 text-sm leading-7 text-slate-500 md:text-base">
            We believe everyone deserves accessible, reliable, and
            quality healthcare from professionals they can trust.
          </p>
        </motion.div>

        {/* Statistics */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <motion.div
                key={stat.id}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="rounded-3xl border border-blue-100 bg-[#F8FAFC] p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-8"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-[#2563EB]">
                  <Icon size={24} />
                </div>

                <h3 className="mt-5 text-3xl font-bold tracking-tight text-[#102A56] sm:text-4xl">
                  <Counter
                    value={stat.value}
                    suffix={stat.suffix}
                  />
                </h3>

                <p className="mt-2 text-xs font-medium text-slate-500 sm:text-sm">
                  {stat.label}
                </p>
              </motion.div>
            );
          })}

        </div>

        {/* Testimonials */}
        <div className="mt-24 grid items-center gap-12 lg:grid-cols-2">

          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              <Star size={15} />
              Patient Experiences
            </span>

            <h2 className="mt-6 text-3xl font-bold leading-tight tracking-tight text-[#102A56] md:text-4xl lg:text-5xl">
              Real Care.{" "}
              <span className="text-[#2563EB]">
                Meaningful Experiences.
              </span>
            </h2>

            <p className="mt-5 max-w-[450px] text-sm leading-7 text-slate-500 md:text-base">
              Discover how patients experience a simpler healthcare
              journey through convenient doctor discovery and booking.
            </p>

            <div className="mt-8 flex items-center gap-3">

              <div className="flex -space-x-3">
                {["SA", "RH", "NJ"].map((initial) => (
                  <div
                    key={initial}
                    className="flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-white bg-blue-100 text-xs font-bold text-[#123EAD]"
                  >
                    {initial}
                  </div>
                ))}
              </div>

              <div>
                <div className="flex gap-0.5 text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={14}
                      fill="currentColor"
                    />
                  ))}
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  Patient feedback examples
                </p>
              </div>

            </div>
          </motion.div>

          {/* Testimonial Card */}
          <div className="relative">

            <div className="absolute -inset-4 rounded-[35px] bg-blue-100/50 blur-2xl" />

            <AnimatePresence mode="wait">

              <motion.div
                key={testimonial.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="relative rounded-[30px] border border-blue-100 bg-gradient-to-br from-white to-[#F0F6FF] p-7 shadow-xl shadow-blue-900/5 sm:p-10"
              >

                <Quote
                  size={45}
                  className="text-blue-200"
                  fill="currentColor"
                />

                <div className="mt-6 flex gap-1 text-amber-400">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star
                      key={i}
                      size={17}
                      fill="currentColor"
                    />
                  ))}
                </div>

                <p className="mt-6 min-h-[150px] text-base leading-8 text-slate-600 sm:text-lg">
                  &quot;{testimonial.review}&quot;
                </p>

                <div className="mt-8 flex items-center justify-between border-t border-blue-100 pt-7">

                  <div className="flex items-center gap-3">

                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#123EAD] text-sm font-bold text-white">
                      {testimonial.initials}
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-[#102A56]">
                        {testimonial.name}
                      </h4>

                      <p className="mt-1 text-xs text-slate-500">
                        {testimonial.role} · {testimonial.location}
                      </p>
                    </div>

                  </div>

                  <div className="flex gap-2">

                    <button
                      onClick={previous}
                      aria-label="Previous testimonial"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-blue-100 bg-white text-[#123EAD] transition hover:bg-[#123EAD] hover:text-white"
                    >
                      <ChevronLeft size={19} />
                    </button>

                    <button
                      onClick={next}
                      aria-label="Next testimonial"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-[#123EAD] text-white transition hover:bg-[#102A56]"
                    >
                      <ChevronRight size={19} />
                    </button>

                  </div>

                </div>

              </motion.div>

            </AnimatePresence>

          </div>

        </div>

      </div>

    </section>
  );
}