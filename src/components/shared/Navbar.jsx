"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, X, ArrowUpRight, ChevronDown, LogOut, Mail, LayoutDashboard } from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/dashboard";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Find Doctor", href: "/doctors" },
  { name: "AI Assistant", href: "/#ai-assistant" },
  { name: "About Us", href: "/about" },
  { name: "Contact Us", href: "/contact" },
];

function getInitials(name) {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user ?? null;

  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    if (!profileOpen) return undefined;

    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") setProfileOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [profileOpen]);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setProfileOpen(false);
      setIsOpen(false);
      setSigningOut(false);
      router.push("/");
      router.refresh();
    }
  }

  const firstName = user?.name?.trim().split(/\s+/)[0];

  const avatar = (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#123EAD] text-xs font-bold text-white">
      {getInitials(user?.name)}
    </span>
  );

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

        {/* Desktop Auth */}
        {isPending ? (
          <div aria-hidden="true" className="hidden h-[44px] w-[190px] animate-pulse rounded-full bg-white/50 lg:block" />
        ) : user ? (
          <div ref={profileRef} className="relative hidden lg:block">
            <button
              type="button"
              onClick={() => setProfileOpen((open) => !open)}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2.5 rounded-full border border-white/70 bg-white/50 py-1.5 pl-1.5 pr-3 text-[13px] font-semibold text-slate-800 transition hover:bg-white/80"
            >
              {avatar}
              <span className="max-w-[130px] truncate">{firstName || "Profile"}</span>
              <ChevronDown
                size={15}
                className={`text-slate-500 transition-transform duration-300 ${profileOpen ? "rotate-180" : ""}`}
              />
            </button>

            {profileOpen && (
              <div
                role="menu"
                className="absolute right-0 top-[calc(100%+10px)] w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
              >
                <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
                  {avatar}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">{user.name}</p>
                    <p className="flex items-center gap-1 truncate text-xs text-slate-500">
                      <Mail size={12} className="shrink-0" />
                      <span className="truncate">{user.email}</span>
                    </p>
                  </div>
                </div>

                <Link
                  href={getDashboardPath(user.role)}
                  role="menuitem"
                  onClick={() => setProfileOpen(false)}
                  className="flex w-full items-center gap-2.5 px-4 py-3.5 text-left text-sm font-medium text-slate-700 transition hover:bg-blue-50 hover:text-[#123EAD]"
                >
                  <LayoutDashboard size={16} />
                  Dashboard
                </Link>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="flex w-full items-center gap-2.5 px-4 py-3.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                >
                  <LogOut size={16} />
                  {signingOut ? "Signing out..." : "Sign Out"}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="hidden items-center gap-2 lg:flex">
            <Link
              href="/sign-in"
              className="rounded-full px-5 py-3 text-[13px] font-semibold text-[#123EAD] transition hover:bg-white/70"
            >
              Sign In
            </Link>

            <Link
              href="/sign-up"
              className="group flex items-center gap-2 rounded-full bg-[#101010] px-6 py-3 text-[13px] font-semibold text-white transition-all duration-300 hover:bg-[#123EAD] hover:shadow-lg hover:shadow-blue-900/20"
            >
              Sign Up

              <ArrowUpRight
                size={15}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        )}

        {/* Mobile Actions */}
        <div className="flex items-center gap-3 lg:hidden">

          {!isPending && !user && (
            <Link
              href="/sign-up"
              className="rounded-full bg-[#101010] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#123EAD]"
            >
              Sign Up
            </Link>
          )}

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

          <div className="border-t border-slate-200/70 pt-3">
            {!isPending && user ? (
              <>
                <div className="flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3">
                  {avatar}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                </div>

                <Link
                  href={getDashboardPath(user.role)}
                  onClick={() => setIsOpen(false)}
                  className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-blue-50 hover:text-[#123EAD]"
                >
                  <LayoutDashboard size={16} />
                  Dashboard
                </Link>

                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-4 py-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                >
                  <LogOut size={16} />
                  {signingOut ? "Signing out..." : "Sign Out"}
                </button>
              </>
            ) : !isPending ? (
              <div className="flex gap-2 px-1 pb-1 pt-2">
                <Link
                  href="/sign-in"
                  onClick={() => setIsOpen(false)}
                  className="flex flex-1 items-center justify-center rounded-full border border-[#123EAD]/25 px-4 py-3 text-sm font-semibold text-[#123EAD] transition hover:bg-blue-50"
                >
                  Sign In
                </Link>

                <Link
                  href="/sign-up"
                  onClick={() => setIsOpen(false)}
                  className="flex flex-1 items-center justify-center rounded-full bg-[#101010] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#123EAD]"
                >
                  Sign Up
                </Link>
              </div>
            ) : null}
          </div>

        </div>
      </div>

    </header>
  );
}
