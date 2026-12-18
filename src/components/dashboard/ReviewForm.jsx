"use client";

import { useState } from "react";
import { Star, Loader2 } from "lucide-react";
import { toast } from "sonner";

/** doctors: [{ doctorId, doctorName }] — doctors the patient has completed visits with. */
export default function ReviewForm({ doctors = [] }) {
  const [form, setForm] = useState({ doctorId: doctors[0]?.doctorId || "", rating: 5, comment: "" });
  const [saving, setSaving] = useState(false);

  if (!doctors.length) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Failed to save review");
      toast.success("Review saved. Thank you!");
      setForm((f) => ({ ...f, comment: "" }));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-[#123EAD]";

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <h2 className="flex items-center gap-2 text-lg font-bold text-[#102A56]">
        <Star size={19} className="text-amber-500" /> Rate your doctor
      </h2>
      <p className="mt-1 text-sm text-slate-400">Reviews are only accepted after a completed appointment.</p>
      <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-[1fr_140px_auto] sm:items-end">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="review-doctor">Doctor</label>
          <select
            id="review-doctor"
            value={form.doctorId}
            onChange={(e) => setForm((f) => ({ ...f, doctorId: e.target.value }))}
            className={inputClass}
            required
          >
            {doctors.map((d) => (
              <option key={d.doctorId} value={d.doctorId}>{d.doctorName}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="review-rating">Rating</label>
          <select
            id="review-rating"
            value={form.rating}
            onChange={(e) => setForm((f) => ({ ...f, rating: Number(e.target.value) }))}
            className={inputClass}
          >
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>{r} star{r > 1 ? "s" : ""}</option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#123EAD] px-6 py-3 text-sm font-semibold text-white hover:bg-[#102A56] disabled:opacity-60"
        >
          {saving && <Loader2 size={16} className="animate-spin" />}
          {saving ? "Saving..." : "Submit review"}
        </button>
        <div className="sm:col-span-3">
          <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="review-comment">Comment (optional)</label>
          <textarea
            id="review-comment"
            value={form.comment}
            onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
            maxLength={1000}
            rows={3}
            className={inputClass}
            placeholder="Share your experience..."
          />
        </div>
      </form>
    </section>
  );
}
