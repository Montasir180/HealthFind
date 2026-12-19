"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  Stethoscope,
  Building2,
  HeartPulse,
  ShieldCheck,
  MapPin,
  Phone,
  Award,
  BriefcaseMedical,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/dashboard";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";

const accountTypes = [
  {
    id: "patient",
    title: "Patient",
    description: "Find doctors and book appointments.",
    icon: HeartPulse,
  },
  {
    id: "doctor",
    title: "Doctor",
    description: "Manage appointments and patients.",
    icon: Stethoscope,
  },
  {
    id: "clinic",
    title: "Clinic",
    description: "Manage your clinic and doctors.",
    icon: Building2,
  },
];

export default function SignUpPage() {
  const router = useRouter();

  const [accountType, setAccountType] = useState("patient");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",

    specialization: "",
    qualification: "",
    medicalLicense: "",
    experience: "",
    hospitalName: "",

    clinicRegistrationNumber: "",
    clinicAddress: "",
    clinicPhone: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // Doctor validation
    if (accountType === "doctor") {
      if (
        !formData.specialization ||
        !formData.qualification ||
        !formData.medicalLicense ||
        !formData.experience ||
        !formData.hospitalName
      ) {
        setError("Please complete all doctor information.");
        return;
      }

      if (Number(formData.experience) < 0) {
        setError("Experience cannot be negative.");
        return;
      }
    }

    // Clinic validation
    if (accountType === "clinic") {
      if (
        !formData.clinicRegistrationNumber ||
        !formData.clinicAddress ||
        !formData.clinicPhone
      ) {
        setError("Please complete all clinic information.");
        return;
      }
    }

    setLoading(true);

    try {
      const signupData = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,

        // Registration selection
        accountType,

        // Doctor details
        ...(accountType === "doctor" && {
          specialization: formData.specialization,
          qualification: formData.qualification,
          medicalLicense: formData.medicalLicense,
          experience: Number(formData.experience),
          hospitalName: formData.hospitalName,
        }),

        // Clinic details
        ...(accountType === "clinic" && {
          clinicRegistrationNumber:
            formData.clinicRegistrationNumber,
          clinicAddress: formData.clinicAddress,
          clinicPhone: formData.clinicPhone,
        }),
      };

      const { error: signupError } =
        await authClient.signUp.email(signupData);

      if (signupError) {
        setError(
          signupError.message || "Unable to create your account."
        );
        return;
      }

      // Get authenticated session
      const { data: session, error: sessionError } =
        await authClient.getSession();

      if (sessionError || !session) {
        router.replace("/sign-in");
        return;
      }

      const user = session.user;

      // Pending operators must not enter operator dashboard.
      if (
        user.role === "operator" &&
        user.operatorStatus !== "approved"
      ) {
        router.replace("/registration-pending");
        router.refresh();
        return;
      }

      router.replace(getDashboardPath(user.role));
      router.refresh();

    } catch (err) {
      console.error("Signup error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 px-4 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  const labelClass =
    "block text-sm font-semibold text-slate-700 mb-2";

  return (
    <main className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-10">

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
              />

              <span className="text-2xl font-bold">
                HealthFind
              </span>

            </Link>
          </div>

          <div className="relative z-10 max-w-md">

            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-blue-100 mb-7">

              <ShieldCheck size={17} />

              Join HealthFind

            </div>

            <h1 className="text-5xl font-bold leading-tight">

              Better healthcare

              <span className="text-sky-300">
                {" "}starts here.
              </span>

            </h1>

            <p className="mt-6 text-lg leading-8 text-blue-100/80">

              Create your account and experience a smarter
              way to discover doctors, manage appointments,
              and access healthcare services.

            </p>

          </div>

          <div className="relative z-10 border-t border-white/15 pt-6">

            <p className="text-sm text-blue-100/70">
              Find the Right Doctor. Get the Right Care.
            </p>

          </div>

        </div>

        {/* RIGHT SIDE */}
        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12">

          <div className="w-full max-w-lg">

            {/* MOBILE LOGO */}
            <Link href="/" className="lg:hidden flex items-center gap-3 mb-8">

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

            {/* HEADING */}
            <div className="mb-7">

              <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">
                Get Started
              </p>

              <h2 className="text-3xl font-bold text-[#172033] mt-3">
                Create your account
              </h2>

              <p className="text-slate-500 mt-3">
                Select your account type to continue.
              </p>

            </div>

            {/* ACCOUNT TYPE */}
            <div className="grid grid-cols-3 gap-3 mb-7">

              {accountTypes.map((item) => {
                const Icon = item.icon;
                const active = accountType === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setAccountType(item.id);
                      setError("");
                    }}
                    className={`relative flex flex-col items-center text-center gap-2 rounded-2xl border p-4 transition ${
                      active
                        ? "border-blue-600 bg-blue-50 ring-2 ring-blue-600/10"
                        : "border-slate-200 hover:border-blue-300 bg-white"
                    }`}
                  >

                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                        active
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <Icon size={22} />
                    </div>

                    <span
                      className={`text-sm font-bold ${
                        active ? "text-blue-700" : "text-slate-700"
                      }`}
                    >
                      {item.title}
                    </span>

                    <span className="hidden sm:block text-[11px] text-slate-400 leading-4">
                      {item.description}
                    </span>

                  </button>
                );
              })}

            </div>

            {/* FORM ERROR */}
            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* COMMON FIELDS */}

              <div>

                <label className={labelClass}>
                  Full Name
                </label>

                <div className="relative">

                  <UserRound
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                    autoComplete="name"
                    className={`${inputClass} pl-12`}
                  />

                </div>

              </div>

              <div>

                <label className={labelClass}>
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
                    className={`${inputClass} pl-12`}
                  />

                </div>

              </div>

              {/* DOCTOR FIELDS */}
              {accountType === "doctor" && (
                <div className="space-y-4 rounded-2xl border border-blue-100 bg-blue-50/50 p-5">

                  <div className="flex items-center gap-2 text-blue-800 font-bold">
                    <Stethoscope size={19} />
                    Doctor Information
                  </div>

                  <div>

                    <label className={labelClass}>
                      Specialization
                    </label>

                    <select
                      name="specialization"
                      value={formData.specialization}
                      onChange={handleChange}
                      required
                      className={inputClass}
                    >
                      <option value="">Select specialization</option>
                      <option value="Cardiology">Cardiology</option>
                      <option value="Neurology">Neurology</option>
                      <option value="Dermatology">Dermatology</option>
                      <option value="Pediatrics">Pediatrics</option>
                      <option value="Orthopedics">Orthopedics</option>
                      <option value="Gynecology">Gynecology</option>
                      <option value="Ophthalmology">Ophthalmology</option>
                      <option value="General Medicine">General Medicine</option>
                      <option value="Psychiatry">Psychiatry</option>
                      <option value="Dentistry">Dentistry</option>
                    </select>

                  </div>

                  <div>

                    <label className={labelClass}>
                      Qualification
                    </label>

                    <div className="relative">

                      <Award
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        type="text"
                        name="qualification"
                        value={formData.qualification}
                        onChange={handleChange}
                        placeholder="e.g. MBBS, FCPS"
                        required
                        className={`${inputClass} pl-12`}
                      />

                    </div>

                  </div>

                  <div>

                    <label className={labelClass}>
                      Medical License Number
                    </label>

                    <input
                      type="text"
                      name="medicalLicense"
                      value={formData.medicalLicense}
                      onChange={handleChange}
                      placeholder="Enter BMDC registration number"
                      required
                      className={inputClass}
                    />

                  </div>

                  <div>

                    <label className={labelClass}>
                      Years of Experience
                    </label>

                    <input
                      type="number"
                      name="experience"
                      value={formData.experience}
                      onChange={handleChange}
                      placeholder="e.g. 5"
                      min="0"
                      required
                      className={inputClass}
                    />

                  </div>

                  <div>

                    <label className={labelClass}>
                      Hospital / Workplace
                    </label>

                    <input
                      type="text"
                      name="hospitalName"
                      value={formData.hospitalName}
                      onChange={handleChange}
                      placeholder="Hospital or clinic name"
                      required
                      className={inputClass}
                    />

                  </div>

                </div>
              )}

              {/* CLINIC FIELDS */}
              {accountType === "clinic" && (
                <div className="space-y-4 rounded-2xl border border-blue-100 bg-blue-50/50 p-5">

                  <div className="flex items-center gap-2 text-blue-800 font-bold">
                    <Building2 size={19} />
                    Clinic Information
                  </div>

                  <div>

                    <label className={labelClass}>
                      Clinic Registration Number
                    </label>

                    <input
                      type="text"
                      name="clinicRegistrationNumber"
                      value={formData.clinicRegistrationNumber}
                      onChange={handleChange}
                      placeholder="Enter registration number"
                      required
                      className={inputClass}
                    />

                  </div>

                  <div>

                    <label className={labelClass}>
                      Clinic Address
                    </label>

                    <div className="relative">

                      <MapPin
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        type="text"
                        name="clinicAddress"
                        value={formData.clinicAddress}
                        onChange={handleChange}
                        placeholder="Enter clinic address"
                        required
                        className={`${inputClass} pl-12`}
                      />

                    </div>

                  </div>

                  <div>

                    <label className={labelClass}>
                      Contact Number
                    </label>

                    <div className="relative">

                      <Phone
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        type="tel"
                        name="clinicPhone"
                        value={formData.clinicPhone}
                        onChange={handleChange}
                        placeholder="+8801XXXXXXXXX"
                        required
                        className={`${inputClass} pl-12`}
                      />

                    </div>

                  </div>

                </div>
              )}

              {/* PASSWORD */}
              <div>

                <label className={labelClass}>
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
                    placeholder="Minimum 8 characters"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className={`${inputClass} pl-12 pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>

                </div>

              </div>

              {/* CONFIRM PASSWORD */}
              <div>

                <label className={labelClass}>
                  Confirm Password
                </label>

                <div className="relative">

                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    required
                    autoComplete="new-password"
                    className={`${inputClass} pl-12 pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>

                </div>

              </div>

              {/* APPROVAL NOTICE */}
              {(accountType === "doctor" || accountType === "clinic") && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">

                  <div className="flex items-center gap-2 font-bold mb-1">
                    <ShieldCheck size={18} />
                    Verification Required
                  </div>

                  Your registration will be reviewed by the
                  HealthFind Admin. Dashboard access will be
                  available after approval.

                </div>
              )}

              {/* TERMS */}
              <p className="text-xs leading-5 text-slate-500">

                By creating an account, you agree to our{" "}

                <Link
                  href="/terms"
                  className="text-blue-600 font-semibold"
                >
                  Terms
                </Link>

                {" "}and{" "}

                <Link
                  href="/privacy-policy"
                  className="text-blue-600 font-semibold"
                >
                  Privacy Policy
                </Link>.

              </p>

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#123EAD] py-4 font-semibold text-white transition hover:bg-[#102A56] disabled:cursor-not-allowed disabled:opacity-60"
              >

                {loading ? "Creating account..." : "Create Account"}

                {!loading && <ArrowRight size={19} />}

              </button>

            </form>

            {/* SOCIAL SIGN UP */}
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
              label="Sign up with Google"
              requestSignUp
              callbackURL="/auth/callback"
              errorCallbackURL="/auth/callback?from=sign-up"
            />

            {accountType !== "patient" && (
              <p className="mt-4 text-center text-xs leading-5 text-slate-400">
                Google sign-up creates a Patient account. To register as a{" "}
                {accountType === "doctor" ? "Doctor" : "Clinic"}, complete the
                form above.
              </p>
            )}

            <p className="mt-7 text-center text-sm text-slate-500">

              Already have an account?{" "}

              <Link
                href="/sign-in"
                className="font-bold text-blue-600 hover:text-blue-700"
              >
                Sign In
              </Link>

            </p>

          </div>

        </div>

      </div>

    </main>
  );
}