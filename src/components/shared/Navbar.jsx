"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Find Doctor", href: "/doctors" },
  { name: "Our Services", href: "/services" },
  { name: "About Us", href: "/about" },
  { name: "Contact Us", href: "/contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="relative z-50 mx-auto w-full max-w-[1440px] px-5 pt-5 md:px-10 md:pt-8">

      <nav className="relative flex h-[76px] items-center justify-between rounded-2xl border border-white/60 bg-white/35 px-5 shadow-[0_8px_40px_rgba(30,64,175,0.04)] backdrop-blur-2xl md:px-10">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">

          <div className="relative h-12 w-12">
            <Image
              src="/Glossy Blue Interlocking Cross Logo.png"
              alt="HealthFind"
              fill
              priority
              sizes="48px"
              className="object-contain"
            />
          </div>

          <span className="text-xl font-bold tracking-tight text-[#123EAD] sm:text-2xl">
            HealthFind
          </span>

        </Link>

        {/* Desktop Navigation */}
        <div className="absolute left-1/2 hidden -translate-x-1/2 items-center rounded-full border border-white/90 bg-white/20 p-1 lg:flex">

          {navLinks.map((link, index) => (
            <Link
              key={link.name}
              href={link.href}
              className={`rounded-full px-4 py-2 text-[13px] font-medium transition-all duration-300 ${
                index === 0
                  ? "text-[#123EAD]"
                  : "text-slate-700 hover:bg-white/70 hover:text-[#123EAD]"
              }`}
            >
              {link.name}
            </Link>
          ))}

        </div>

        {/* Desktop Button */}
        <Link
          href="/register"
          className="group hidden items-center gap-2 rounded-full bg-[#101010] px-7 py-3 text-[13px] font-semibold text-white transition-all duration-300 hover:bg-[#123EAD] hover:shadow-lg hover:shadow-blue-900/20 lg:flex"
        >
          Get Started

          <ArrowUpRight
            size={15}
            className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </Link>

        {/* Mobile Actions */}
        <div className="flex items-center gap-3 lg:hidden">

          <Link
            href="/register"
            className="rounded-full bg-[#101010] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#123EAD]"
          >
            Get Started
          </Link>

          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white bg-white/60 text-slate-800"
          >
            {isOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

        </div>

      </nav>

      {/* Mobile Menu */}
      <div
        className={`absolute left-5 right-5 top-[105px] overflow-hidden rounded-2xl border border-white/70 bg-white/90 shadow-xl backdrop-blur-2xl transition-all duration-300 lg:hidden ${
          isOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-3 opacity-0"
        }`}
      >
        <div className="space-y-1 p-4">

          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className="block rounded-xl px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-blue-50 hover:text-[#123EAD]"
            >
              {link.name}
            </Link>
          ))}

        </div>
      </div>

    </header>
  );
}