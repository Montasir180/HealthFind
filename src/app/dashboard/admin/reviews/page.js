import { FileText } from "lucide-react";

import { requireRole } from "@/lib/auth-guard";
import { getDatabase } from "@/lib/db";
import EmptyState from "@/components/dashboard/EmptyState";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { ReviewActions } from "@/components/dashboard/AdminActions";

export const instant = false;

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default async function AdminReviewsPage() {
  await requireRole(["admin"]);
  const db = await getDatabase();
  const reviews = await db.collection("reviews").find({}).sort({ createdAt: -1 }).limit(100).toArray();

  const doctorIds = [...new Set(reviews.map((r) => r.doctorId).filter(Boolean))];
  const doctors = doctorIds.length
    ? await db.collection("doctors").find({ userId: { $in: doctorIds } }, { projection: { userId: 1, name: 1 } }).toArray()
    : [];
  const nameById = new Map(doctors.map((d) => [d.userId, d.name]));

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#102A56]">Reviews</h1>
        <p className="mt-1 text-sm text-slate-400">Moderate patient reviews of doctors.</p>
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No reviews yet"
          description="Patient reviews will appear here for moderation once a review feature is launched. No review records exist in the database yet."
        />
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <article key={review._id.toString()} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-800">{review.doctorId ? nameById.get(String(review.doctorId)) || "Doctor" : "Doctor"}</p>
                  <p className="text-sm text-slate-400">
                    {review.rating ? `${review.rating}/5 · ` : ""}
                    {formatDate(review.createdAt)}
                  </p>
                  {review.comment && <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{review.comment}</p>}
                  <div className="mt-2">
                    <StatusBadge status={review.isActive === false ? "inactive" : "active"} />
                  </div>
                </div>
                <ReviewActions review={{ _id: review._id.toString(), isActive: review.isActive }} />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
