"use client";

import { useEffect, useState } from "react";
import { Clock, Plus, Trash2, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";

const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default function AvailabilityPage() {
  const [day, setDay] = useState("Sunday");
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadAvailability() {
      try {
        const response = await fetch("/api/operator/availability");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message);
        }

        const selected = data.availability.find(
          (item) => item.dayOfWeek === day
        );

        setSlots(selected?.slots || []);
      } catch (error) {
        toast.error(error.message || "Unable to load availability");
      } finally {
        setLoading(false);
      }
    }

    loadAvailability();
  }, [day]);

  function addSlot() {
    setSlots((prev) => [
      ...prev,
      {
        startTime: "10:00",
        endTime: "10:30",
        isActive: true,
      },
    ]);
  }

  function updateSlot(index, field, value) {
    setSlots((prev) =>
      prev.map((slot, i) =>
        i === index ? { ...slot, [field]: value } : slot
      )
    );
  }

  function removeSlot(index) {
    setSlots((prev) => prev.filter((_, i) => i !== index));
  }

  async function saveAvailability() {
    setSaving(true);

    try {
      const response = await fetch("/api/operator/availability", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          dayOfWeek: day,
          slots,
          isActive: true,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      toast.success("Availability saved!");
    } catch (error) {
      toast.error(error.message || "Failed to save availability");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={30} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] space-y-7 px-4 py-6 sm:px-6 lg:px-10">

      <div>
        <p className="text-sm font-semibold text-blue-600">
          Schedule Management
        </p>

        <h1 className="mt-2 text-3xl font-bold text-[#102A56]">
          My Availability
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage your weekly consultation schedule.
        </p>
      </div>

      <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">

        <label className="mb-3 block text-sm font-bold text-slate-700">
          Select Day
        </label>

        <select
          value={day}
          onChange={(e) => setDay(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none sm:max-w-xs"
        >
          {days.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>
            <h2 className="text-lg font-bold text-[#102A56]">
              {day} Time Slots
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Add your available consultation times.
            </p>
          </div>

          <button
            type="button"
            onClick={addSlot}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700"
          >
            <Plus size={18} />
            Add Time Slot
          </button>

        </div>

        <div className="mt-6 space-y-4">

          {slots.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 py-12 text-center">
              <Clock className="mx-auto text-slate-400" size={30} />

              <p className="mt-3 font-semibold text-slate-700">
                No time slots added
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Add a time slot to start building your schedule.
              </p>
            </div>
          ) : (
            slots.map((slot, index) => (
              <div
                key={index}
                className="grid gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 sm:grid-cols-[1fr_1fr_auto]"
              >

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-500">
                    Start Time
                  </label>

                  <input
                    type="time"
                    value={slot.startTime}
                    onChange={(e) =>
                      updateSlot(index, "startTime", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white p-3"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-500">
                    End Time
                  </label>

                  <input
                    type="time"
                    value={slot.endTime}
                    onChange={(e) =>
                      updateSlot(index, "endTime", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white p-3"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => removeSlot(index)}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-500 hover:bg-red-100"
                    aria-label="Remove time slot"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

              </div>
            ))
          )}

        </div>

        <div className="mt-7 flex justify-end border-t border-slate-100 pt-6">

          <button
            type="button"
            onClick={saveAvailability}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#123EAD] px-6 py-3 text-sm font-semibold text-white hover:bg-[#102A56] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {saving ? "Saving..." : "Save Schedule"}
          </button>

        </div>

      </section>
    </div>
  );
}