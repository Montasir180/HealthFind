"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  HeartPulse,
  Brain,
  Baby,
  Bone,
  Eye,
  Stethoscope,
  ArrowUpRight,
} from "lucide-react";

const departments = [
  {
    id: 1,
    name: "Cardiology",
    description: "Expert care for your heart and cardiovascular health.",
    icon: HeartPulse,
    color: "#EF4444",
    bg: "#FEF2F2",
  },
  {
    id: 2,
    name: "Neurology",
    description: "Specialized treatment for brain and nervous system.",
    icon: Brain,
    color: "#8B5CF6",
    bg: "#F5F3FF",
  },
  {
    id: 3,
    name: "Pediatrics",
    description: "Gentle and dedicated healthcare for your children.",
    icon: Baby,
    color: "#0EA5E9",
    bg: "#F0F9FF",
  },
  {
    id: 4,
    name: "Orthopedics",
    description: "Advanced care for bones, joints and muscles.",
    icon: Bone,
    color: "#D97706",
    bg: "#FFFBEB",
  },
  {
    id: 5,
    name: "Ophthalmology",
    description: "Professional eye care for clearer vision.",
    icon: Eye,
    color: "#0891B2",
    bg: "#ECFEFF",
  },
  {
    id: 6,
    name: "General Medicine",
    description: "Complete primary healthcare for everyday wellness.",
    icon: Stethoscope,
    color: "#16A34A",
    bg: "#F0FDF4",
  },
];

export default function Departments() {
  const [doctorCounts, setDoctorCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const fetchDoctorCounts = async () => {
      try {
        const response = await fetch("/api/departments", {
          cache: "no-store",
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok || !data.success || !data.counts || typeof data.counts !== "object") {
          throw new Error(data.message || "Failed to fetch departments");
        }

        setDoctorCounts(data.counts);
        setError(false);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Department fetch error:", err);
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchDoctorCounts();

    // Refresh doctor counts every 30 seconds
    const interval = setInterval(fetchDoctorCounts, 30000);

    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, []);

  return (
    <section className="relative mx-auto max-w-360 px-5 py-24 md:px-10 lg:px-16">

      {/* Section Heading */}
      <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">

        <div>
          <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            <HeartPulse size={15} />
            Medical Specialties
          </span>

          <h2 className="max-w-137.5 text-3xl font-bold leading-tight tracking-tight text-[#102A56] md:text-4xl lg:text-5xl">
            Find the Right Care for{" "}
            <span className="text-[#2563EB]">Your Health</span>
          </h2>

          <p className="mt-4 max-w-125 text-sm leading-7 text-slate-500 md:text-base">
            Explore our medical departments and connect with experienced
            specialists dedicated to your wellbeing.
          </p>
        </div>

        <Link
          href="/doctors"
          className="group inline-flex items-center gap-2 text-sm font-bold text-[#123EAD] transition hover:text-sky-500"
        >
          Explore All Doctors

          <ArrowUpRight
            size={18}
            className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
          />
        </Link>

      </div>

      {/* Department Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

        {departments.map((department) => {
          const Icon = department.icon;

          const count =
            doctorCounts[department.name.toLowerCase()] ?? 0;

          return (
            <Link
              href={`/doctors?department=${encodeURIComponent(department.name)}`}
              key={department.id}
              className="group relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white p-7 transition-all duration-500 hover:-translate-y-2 hover:border-blue-200 hover:shadow-[0_20px_50px_rgba(37,99,235,0.10)]"
            >

              {/* Background Decoration */}
              <div
                className="absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-60"
                style={{ backgroundColor: department.bg }}
              />

              <div className="relative z-10 flex items-start justify-between">

                {/* Icon */}
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-2xl transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3"
                  style={{
                    backgroundColor: department.bg,
                    color: department.color,
                  }}
                >
                  <Icon size={30} strokeWidth={1.7} />
                </div>

                {/* Arrow */}
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-400 transition-all duration-300 group-hover:border-[#123EAD] group-hover:bg-[#123EAD] group-hover:text-white">
                  <ArrowUpRight size={19} />
                </div>

              </div>

              {/* Content */}
              <div className="relative z-10 mt-7">

                <h3 className="text-xl font-bold text-[#102A56] transition-colors group-hover:text-[#2563EB]">
                  {department.name}
                </h3>

                <p className="mt-3 min-h-12 text-sm leading-6 text-slate-500">
                  {department.description}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">

                  <span className="text-xs font-semibold text-slate-500">
                    {loading
                      ? "Loading doctors..."
                      : error
                        ? "Count unavailable"
                        : `${count} ${count === 1 ? "Doctor" : "Doctors"}`}
                  </span>

                  <span className="text-xs font-bold text-[#2563EB]">
                    Explore Department
                  </span>

                </div>

              </div>

            </Link>
          );
        })}

      </div>

    </section>
  );
}