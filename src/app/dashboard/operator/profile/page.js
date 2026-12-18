"use client";

import { useEffect, useState } from "react";
import {
  UserRound,
  Stethoscope,
  Building2,
  Save,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import DoctorImageUpload from "@/components/dashboard/DoctorImageUpload";

export default function OperatorProfilePage() {
  const [profile, setProfile] = useState(null);
  const [operatorType, setOperatorType] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    specialization: "",
    qualification: "",
    experience: "",
    hospitalName: "",
    consultationFee: "",
    address: "",
    phone: "",
  });

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch("/api/operator/profile");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load profile");
        }

        const p = data.profile;

        setProfile(p);

        // Determine operator type from profile fields
        const type = p.specialization !== undefined ||
          p.qualification !== undefined
          ? "doctor"
          : "clinic";

        setOperatorType(type);

        setForm({
          specialization: p.specialization || "",
          qualification: p.qualification || "",
          experience: p.experience ?? "",
          hospitalName: p.hospitalName || "",
          consultationFee: p.consultationFee ?? "",
          address: p.address || "",
          phone: p.phone || "",
        });
      } catch (error) {
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);

    try {
      const payload =
        operatorType === "doctor"
          ? {
              specialization: form.specialization,
              qualification: form.qualification,
              experience: Number(form.experience),
              hospitalName: form.hospitalName,
              consultationFee: form.consultationFee === "" ? 0 : Number(form.consultationFee),
            }
          : {
              address: form.address,
              phone: form.phone,
            };

      const response = await fetch("/api/operator/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Update failed");
      }

      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-4xl p-8 text-center">
        <h2 className="text-xl font-bold text-slate-800">
          Profile not found
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Your operator profile could not be loaded.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-8 px-4 py-6 sm:px-6 lg:px-10">

      {/* Header */}
      <section>
        <p className="text-sm font-semibold text-blue-600">
          Account Settings
        </p>

        <h1 className="mt-2 text-3xl font-bold text-[#102A56]">
          {operatorType === "doctor"
            ? "Doctor Profile"
            : "Clinic Profile"}
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage your professional information.
        </p>
      </section>

      {/* Profile overview */}
      <section className="flex flex-col gap-5 rounded-3xl bg-gradient-to-r from-[#102A56] to-[#123EAD] p-7 text-white sm:flex-row sm:items-center">

        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-white/15">
          {operatorType === "doctor" && profile.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.imageUrl} alt={profile.name || "Doctor"} className="h-full w-full object-cover" />
          ) : operatorType === "doctor" ? (
            <Stethoscope size={32} />
          ) : (
            <Building2 size={32} />
          )}
        </div>

        <div className="flex-1">
          <h2 className="text-2xl font-bold">
            {profile.name}
          </h2>

          <p className="mt-1 text-sm text-blue-100">
            {profile.email}
          </p>

          <div className="mt-3 flex items-center gap-2 text-sm">
            <ShieldCheck size={17} />
            {profile.verificationStatus === "approved"
              ? "Verified"
              : "Verification Pending"}
          </div>
        </div>

        <span className="w-fit rounded-full bg-white/15 px-4 py-2 text-xs font-semibold uppercase">
          {operatorType}
        </span>
      </section>

      {/* Doctor Images (profile picture via ImgBB; license/certificates private) */}
      {operatorType === "doctor" && (
        <DoctorImageUpload
          profile={profile}
          onUpdate={(partial) => setProfile((prev) => ({ ...prev, ...partial }))}
        />
      )}

      {/* Profile Form */}
      <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">

        <div className="mb-7 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <UserRound size={22} />
          </div>

          <div>
            <h2 className="font-bold text-[#102A56]">
              Professional Information
            </h2>
            <p className="text-xs text-slate-500">
              Update your profile information below.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          {operatorType === "doctor" ? (
            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Specialization
                </label>
                <input
                  name="specialization"
                  value={form.specialization}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder="Cardiology"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Qualification
                </label>
                <input
                  name="qualification"
                  value={form.qualification}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder="MBBS, FCPS"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Experience (Years)
                </label>
                <input
                  type="number"
                  min="0"
                  max="80"
                  name="experience"
                  value={form.experience}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder="5"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Hospital Name
                </label>
                <input
                  name="hospitalName"
                  value={form.hospitalName}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Hospital name"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Consultation Fee (৳)
                </label>
                <input
                  type="number"
                  min="0"
                  name="consultationFee"
                  value={form.consultationFee}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="0"
                />
                <p className="mt-1 text-xs text-slate-400">
                  Shown on your public profile. Leave 0 if patients pay at the chamber.
                </p>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Medical License
                </label>
                <input
                  value={profile.medicalLicense || ""}
                  disabled
                  className={`${inputClass} cursor-not-allowed opacity-70`}
                />
                <p className="mt-1 text-xs text-slate-400">
                  Contact administration to correct your license information.
                </p>
              </div>

            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Clinic Address
                </label>
                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder="Dhanmondi, Dhaka"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Clinic Phone
                </label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder="01XXXXXXXXX"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Registration Number
                </label>
                <input
                  value={profile.registrationNumber || ""}
                  disabled
                  className={`${inputClass} cursor-not-allowed opacity-70`}
                />
              </div>

            </div>
          )}

          <div className="flex justify-end border-t border-slate-100 pt-6">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#123EAD] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#102A56] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}

              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>

        </form>
      </section>

    </div>
  );
}