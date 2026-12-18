"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Save } from "lucide-react";
import StatusBadge from "@/components/dashboard/StatusBadge";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-[#123EAD] focus:ring-2 focus:ring-blue-100";
const labelClass = "block text-sm font-semibold text-slate-700 mb-2";

/**
 * Department CRUD manager. apiBase is "/api/clinic/departments" (clinic
 * scope) or "/api/admin/departments" (platform scope) — the server enforces
 * ownership either way.
 */
export default function DepartmentsManager({ departments, apiBase, allowCreate = true }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", imageUrl: "" });
  const [editingId, setEditingId] = useState("");
  const [editForm, setEditForm] = useState({ name: "", description: "", imageUrl: "" });

  async function request(url, options) {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Request failed");
    return data;
  }

  async function create(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await request(apiBase, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      toast.success("Department created");
      setForm({ name: "", description: "", imageUrl: "" });
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveEdit(id) {
    try {
      await request(`${apiBase}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      toast.success("Department updated");
      setEditingId("");
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function toggleActive(department) {
    try {
      await request(`${apiBase}/${department._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: department.isActive === false }),
      });
      toast.success("Department updated");
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this department?")) return;
    try {
      await request(`${apiBase}/${id}`, { method: "DELETE" });
      toast.success("Department deleted");
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <div className="space-y-6">
      {allowCreate && (
        <form onSubmit={create} className="space-y-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-[#102A56]">Add Department</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="dept-name" className={labelClass}>Name *</label>
              <input
                id="dept-name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
                placeholder="e.g. Cardiology"
              />
            </div>
            <div>
              <label htmlFor="dept-image" className={labelClass}>Image URL</label>
              <input
                id="dept-image"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className={inputClass}
                placeholder="https://..."
              />
            </div>
          </div>
          <div>
            <label htmlFor="dept-desc" className={labelClass}>Description</label>
            <textarea
              id="dept-desc"
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#123EAD] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#102A56] disabled:opacity-60"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
            {saving ? "Creating..." : "Create Department"}
          </button>
        </form>
      )}

      {departments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
          <p className="font-bold text-slate-700">No departments yet</p>
          <p className="mt-2 text-sm text-slate-400">Departments you create will be listed here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {departments.map((department) => (
            <div key={department._id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              {editingId === department._id ? (
                <div className="space-y-3">
                  <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className={inputClass} />
                  <input value={editForm.imageUrl} onChange={(e) => setEditForm({ ...editForm, imageUrl: e.target.value })} className={inputClass} placeholder="Image URL" />
                  <textarea rows={2} value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} className={inputClass} />
                  <div className="flex gap-2">
                    <button onClick={() => saveEdit(department._id)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#123EAD] px-4 py-2 text-xs font-semibold text-white hover:bg-[#102A56]">
                      <Save size={14} /> Save
                    </button>
                    <button onClick={() => setEditingId("")} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-800">{department.name}</p>
                    {department.description && <p className="mt-1 max-w-xl text-sm text-slate-400">{department.description}</p>}
                    <div className="mt-2">
                      <StatusBadge status={department.isActive === false ? "inactive" : "active"} />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        setEditingId(department._id);
                        setEditForm({
                          name: department.name || "",
                          description: department.description || "",
                          imageUrl: department.imageUrl || "",
                        });
                      }}
                      className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                    >
                      Edit
                    </button>
                    <button onClick={() => toggleActive(department)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">
                      {department.isActive === false ? "Activate" : "Deactivate"}
                    </button>
                    <button onClick={() => remove(department._id)} className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100">
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
