"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Heart, Trash2 } from "lucide-react";

export default function FavoriteManager({ doctors, favoriteDoctorIds }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState("");
  const favorites = new Set(favoriteDoctorIds);

  async function add(doctorId) {
    setBusyId(doctorId);
    try {
      const response = await fetch("/api/patient/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doctorId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to add favorite");
      toast.success("Added to favorites");
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyId("");
    }
  }

  async function remove(doctorId) {
    setBusyId(doctorId);
    try {
      const response = await fetch(`/api/patient/favorites?doctorId=${encodeURIComponent(doctorId)}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to remove favorite");
      toast.success("Removed from favorites");
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {doctors.map((doctor) => {
        const isFavorite = favorites.has(doctor.userId);
        return (
          <div key={doctor.userId} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-bold text-[#102A56]">{doctor.name}</p>
                <p className="text-sm text-slate-400">{doctor.specialization || "Doctor"}</p>
                {doctor.hospitalName && <p className="mt-1 text-xs text-slate-400">{doctor.hospitalName}</p>}
              </div>
              <Heart size={20} className={isFavorite ? "fill-red-500 text-red-500" : "text-slate-300"} />
            </div>
            <div className="mt-4 flex gap-2">
              <a
                href={`/doctors/${doctor.userId}`}
                className="rounded-lg bg-[#123EAD] px-3 py-2 text-xs font-semibold text-white hover:bg-[#102A56]"
              >
                View Profile
              </a>
              {isFavorite ? (
                <button
                  disabled={busyId === doctor.userId}
                  onClick={() => remove(doctor.userId)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                >
                  <Trash2 size={14} /> {busyId === doctor.userId ? "..." : "Remove"}
                </button>
              ) : (
                <button
                  disabled={busyId === doctor.userId}
                  onClick={() => add(doctor.userId)}
                  className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                >
                  {busyId === doctor.userId ? "..." : "Add Favorite"}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
