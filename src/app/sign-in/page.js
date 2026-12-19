"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";

import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/dashboard";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect");
  const safeRedirect =
    redirectParam && redirectParam.startsWith("/doctors/") && !redirectParam.startsWith("//")
      ? redirectParam
      : null;

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const { error: signInError } =
        await authClient.signIn.email({
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        });

      if (signInError) {
        setError(signInError.message || "Invalid email or password.");
        return;
      }

      const { data: session, error: sessionError } =
        await authClient.getSession();

      if (sessionError || !session) {
        setError("Unable to retrieve your session. Please try again.");
        return;
      }

      const dashboard = getDashboardPath(session.user.role);

      router.replace(safeRedirect && session.user.role === "patient" ? safeRedirect : dashboard);
      router.refresh();
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 bg-white rounded-[28px] overflow-hidden shadow-xl border border-slate-100">

        {/* LEFT SIDE */}
        <div className="hidden lg:flex relative flex-col justify-between bg-[#102A56] p-12 text-white overflow-hidden">

          <div className="absolute w-96 h-96 bg-blue-500/20 rounded-full blur-3xl -top-32 -right-32" />
          <div className="absolute w-80 h-80 bg-sky-400/10 rounded-full blur-3xl -bottom-20 -left-20" />

          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/Glossy Blue Interlocking Cross Logo.png"
                alt="HealthFind"
                width={45}
                height={45}
                className="object-contain"
              />

              <span className="text-2xl font-bold tracking-tight">
                HealthFind
              </span>
            </Link>
          </div>

          <div className="relative z-10 max-w-md">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-blue-100 mb-7">
              <ShieldCheck size={17} />
              Your health, our priority
            </div>

            <h1 className="text-5xl font-bold leading-tight">
              Better healthcare
              <span className="text-sky-300"> starts here.</span>
            </h1>

            <p className="mt-6 text-lg leading-8 text-blue-100/80">
              Find trusted healthcare professionals, book appointments,
              and manage your healthcare journey from one place.
            </p>
          </div>

          <div className="relative z-10 border-t border-white/15 pt-6">
            <p className="text-sm text-blue-100/70">
              Find the Right Doctor. Get the Right Care.
            </p>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="flex items-center justify-center p-7 sm:p-12 lg:p-14">

          <div className="w-full max-w-md">

            <Link href="/" className="lg:hidden flex items-center gap-3 mb-10">
              <Image
                src="/Glossy Blue Interlocking Cross Logo.png"
                alt="HealthFind"
                width={42}
                height={42}
              />

              <span className="text-2xl font-bold text-[#102A56]">
                HealthFind
              </span>
            </Link>

            <div className="mb-9">
              <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">
                Welcome Back
              </p>

              <h2 className="text-3xl sm:text-4xl font-bold text-[#172033] mt-3">
                Sign in to your account
              </h2>

              <p className="text-slate-500 mt-3">
                Enter your details to access your HealthFind account.
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* EMAIL */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    autoComplete="email"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-12 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <Link
                  href="/forgot-password"
                  className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#123EAD] py-4 font-semibold text-white transition hover:bg-[#102A56] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}

                {!loading && <ArrowRight size={19} />}
              </button>
            </form>

            {/* SOCIAL SIGN IN */}
            <div
              className="my-6 flex items-center gap-4"
              aria-hidden="true"
            >
              <span className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                OR
              </span>
              <span className="h-px flex-1 bg-slate-200" />
            </div>

            <GoogleSignInButton
              label="Sign in with Google"
              callbackURL={
                safeRedirect
                  ? `/auth/callback?redirect=${encodeURIComponent(safeRedirect)}`
                  : "/auth/callback"
              }
              errorCallbackURL="/auth/callback?from=sign-in"
            />

            <p className="mt-8 text-center text-sm text-slate-500">
              Don&apos;t have an account?{" "}
              <Link
                href="/sign-up"
                className="font-bold text-blue-600 hover:text-blue-700"
              >
                Create an account
              </Link>
            </p>

            <p className="mt-8 text-center text-xs text-slate-400">
              Secure access powered by HealthFind.
            </p>

          </div>
        </div>
      </div>
    </main>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4">
          <p className="text-sm text-slate-400">Loading sign in...</p>
        </main>
      }
    >
      <SignInForm />
    </Suspense>
  );
}