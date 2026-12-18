"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Save } from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-[#123EAD] focus:ring-2 focus:ring-blue-100";
const labelClass = "block text-sm font-semibold text-slate-700 mb-2";

const emptyMed = () => ({ name: "", dosage: "", frequency: "", duration: "", instructions: "" });

export default function PrescriptionForm({ appointments }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState(appointments[0]?._id || "");
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");
  const [medications, setMedications] = useState([emptyMed()]);

  const chosen = appointments.find((a) => a._id === selected);

  function updateMed(index, field, value) {
    setMedications((prev) => prev.map((med, i) => (i === index ? { ...med, [field]: value } : med)));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!chosen) {
      toast.error("Select a patient appointment first");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/prescriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: chosen.patientId,
          appointmentId: chosen._id,
          diagnosis,
          notes,
          medications: medications.filter((m) => m.name.trim()),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to save prescription");
      toast.success("Prescription saved");
      setDiagnosis("");
      setNotes("");
      setMedications([emptyMed()]);
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  if (!appointments.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-sm text-slate-400">
        You need a confirmed or completed appointment before issuing a prescription.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-[#102A56]">New Prescription</h2>

      <div>
        <label htmlFor="appointment" className={labelClass}>Patient appointment</label>
        <select id="appointment" value={selected} onChange={(e) => setSelected(e.target.value)} className={inputClass} required>
          {appointments.map((a) => (
            <option key={a._id} value={a._id}>
              {a.patientName} — {a.appointmentDateKey} {a.slot?.startTime || ""}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="diagnosis" className={labelClass}>Diagnosis *</label>
        <input id="diagnosis" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} className={inputClass} required />
      </div>

      <div className="space-y-3">
        <p className={labelClass}>Medications *</p>
        {medications.map((med, index) => (
          <div key={index} className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
            <input placeholder="Medication name *" value={med.name} onChange={(e) => updateMed(index, "name", e.target.value)} className={inputClass} required={index === 0} />
            <input placeholder="Dosage (e.g. 500mg)" value={med.dosage} onChange={(e) => updateMed(index, "dosage", e.target.value)} className={inputClass} />
            <input placeholder="Frequency (e.g. Twice daily)" value={med.frequency} onChange={(e) => updateMed(index, "frequency", e.target.value)} className={inputClass} />
            <input placeholder="Duration (e.g. 7 days)" value={med.duration} onChange={(e) => updateMed(index, "duration", e.target.value)} className={inputClass} />
            <input placeholder="Instructions" value={med.instructions} onChange={(e) => updateMed(index, "instructions", e.target.value)} className={`${inputClass} sm:col-span-2`} />
            {medications.length > 1 && (
              <button type="button" onClick={() => setMedications((prev) => prev.filter((_, i) => i !== index))} className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700">
                <Trash2 size={14} /> Remove medication
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => setMedications((prev) => [...prev, emptyMed()])}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
        >
          <Plus size={14} /> Add medication
        </button>
      </div>

      <div>
        <label htmlFor="notes" className={labelClass}>Notes</label>
        <textarea id="notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-[#123EAD] px-6 py-3 text-sm font-semibold text-white hover:bg-[#102A56] disabled:opacity-60"
      >
        {saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
        {saving ? "Saving..." : "Save Prescription"}
      </button>
    </form>
  );
}
