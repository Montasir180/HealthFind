"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Mail,
  MapPin,
  Phone,
  ArrowUpRight,
} from "lucide-react";

// Brand icons (Facebook/Instagram/Linkedin) are no longer exported by
// lucide-react, so the social buttons render short text marks instead.
const socialLinks = [
  { symbol: "f", href: "#", label: "Facebook" },
  { symbol: "ig", href: "#", label: "Instagram" },
  { symbol: "in", href: "#", label: "LinkedIn" },
];

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "Find a Doctor", href: "/doctors" },
  { name: "Our Services", href: "/services" },
  { name: "About Us", href: "/about" },
  { name: "Contact Us", href: "/contact" },
];

const departments = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Orthopedics",
  "Ophthalmology",
  "General Medicine",
];

function subscribeToYear() {
  return () => {};
}

export default function Footer() {
  // Read the year client-side only: reading `new Date()` during render is
  // rejected by Next.js prerendering (Cache Components), and the server
  // snapshot (`null`) avoids a hydration mismatch.
  const year = useSyncExternalStore(
    subscribeToYear,
    () => new Date().getFullYear(),
    () => null,
  );

  return (
    <footer className="relative overflow-hidden bg-[#102A56] text-white">
      {/* Decorative background */}
      <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-[#38BDF8]/10 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-[#123EAD]/30 blur-3xl" />

      <div className="relative mx-auto max-w-[1440px] px-6 pt-16 md:px-10 lg:px-16">
        {/* Main footer content */}
        <div className="grid gap-12 border-b border-white/10 pb-14 md:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div>
            <Link href="/" className="mb-5 inline-flex items-center gap-3">
              <Image
                src="/Glossy Blue Interlocking Cross Logo.png"
                alt="HealthFind Logo"
                width={48}
                height={48}
                className="rounded-xl"
              />

              <span className="text-2xl font-bold tracking-tight">
                Health<span className="text-[#38BDF8]">Find</span>
              </span>
            </Link>

            <p className="max-w-sm text-sm leading-7 text-blue-100/70">
              Find the right doctor. Get the right care. HealthFind helps you
              discover healthcare professionals and manage your appointments
              with confidence.
            </p>

            {/* Social links */}
            <div className="mt-7 flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-sm font-bold transition-all duration-300 hover:-translate-y-1 hover:border-[#38BDF8] hover:bg-[#38BDF8] hover:text-[#102A56]"
                >
                  {social.symbol}
                </a>
              ))}

              <a
                href="#"
                aria-label="X"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-lg font-semibold transition-all duration-300 hover:-translate-y-1 hover:border-[#38BDF8] hover:bg-[#38BDF8] hover:text-[#102A56]"
              >
                𝕏
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-6 text-lg font-semibold">Quick Links</h3>

            <ul className="space-y-4">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="group flex items-center gap-2 text-sm text-blue-100/70 transition-colors hover:text-[#38BDF8]"
                  >
                    <ArrowUpRight
                      size={14}
                      className="opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100"
                    />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Departments */}
          <div>
            <h3 className="mb-6 text-lg font-semibold">Departments</h3>

            <ul className="space-y-4">
              {departments.map((department) => (
                <li key={department}>
                  <Link
                    href={`/doctors?department=${encodeURIComponent(department)}`}
                    className="text-sm text-blue-100/70 transition-colors hover:text-[#38BDF8]"
                  >
                    {department}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-6 text-lg font-semibold">Get In Touch</h3>

            <p className="mb-6 text-sm leading-6 text-blue-100/70">
              Have questions about appointments or our platform? We&apos;d love to
              hear from you.
            </p>

            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <Mail size={19} className="mt-1 shrink-0 text-[#38BDF8]" />
                <span className="text-sm text-blue-100/70">
                  support@healthfind.example
                </span>
              </div>

              <div className="flex items-start gap-3">
                <Phone size={19} className="mt-1 shrink-0 text-[#38BDF8]" />
                <span className="text-sm text-blue-100/70">
                  Contact details coming soon
                </span>
              </div>

              <div className="flex items-start gap-3">
                <MapPin size={19} className="mt-1 shrink-0 text-[#38BDF8]" />
                <span className="text-sm text-blue-100/70">
                  Bangladesh
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Medical disclaimer */}
        <div className="border-b border-white/10 py-7">
          <h4 className="mb-2 text-sm font-semibold text-[#38BDF8]">
            Medical Disclaimer
          </h4>

          <p className="max-w-5xl text-xs leading-6 text-blue-100/60">
            HealthFind is a healthcare discovery and appointment-booking
            platform. Information provided by the AI assistant is for general
            informational purposes only and is not a substitute for
            professional medical advice, diagnosis, or treatment. Always
            consult a qualified healthcare professional regarding medical
            concerns. In an emergency, contact local emergency services.
          </p>
        </div>

        {/* Copyright */}
        <div className="flex flex-col items-center justify-between gap-4 py-7 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-blue-100/60">
            © {year} HealthFind. All rights reserved.
          </p>

          <div className="flex items-center gap-6 text-xs text-blue-100/60">
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-[#38BDF8]"
            >
              Privacy Policy
            </Link>

            <Link
              href="/terms"
              className="transition-colors hover:text-[#38BDF8]"
            >
              Terms & Conditions
            </Link>
          </div>

          <p className="text-xs text-blue-100/60">
            Designed with care <span className="text-[#38BDF8]">♥</span>
          </p>
        </div>
      </div>
    </footer>
  );
}