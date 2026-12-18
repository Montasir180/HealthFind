import { Heart } from "lucide-react";

import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import EmptyState from "@/components/dashboard/EmptyState";
import FavoriteManager from "@/components/dashboard/FavoriteManager";

export const instant = false;

export default async function PatientFavoritesPage() {
  const session = await requireRole(["patient"]);
  const db = await getDatabase();

  const [doctors, favorites] = await Promise.all([
    db
      .collection("doctors")
      .find(
        { verificationStatus: "approved", isActive: true },
        { projection: { userId: 1, name: 1, specialization: 1, hospitalName: 1, _id: 0 } }
      )
      .sort({ name: 1 })
      .limit(100)
      .toArray(),
    db.collection("favorites").find({ patientId: session.user.id }).toArray(),
  ]);

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Favorite Doctors</h1>
        <p className="mt-1 text-sm text-slate-400">Doctors you have saved for quick booking.</p>
      </div>

      {doctors.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No doctors available yet"
          description="Approved doctors will appear here once they join HealthFind."
        />
      ) : (
        <FavoriteManager
          doctors={doctors}
          favoriteDoctorIds={favorites.map((f) => f.doctorId)}
        />
      )}
    </div>
  );
}
