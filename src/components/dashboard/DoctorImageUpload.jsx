"use client";

import { useState } from "react";
import {
  ImagePlus,
  Upload,
  Trash2,
  X,
  Loader2,
  ShieldCheck,
  FileText,
  Eye,
  Building2,
  IdCard,
  Award,
  Camera,
} from "lucide-react";
import { toast } from "sonner";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ACCEPT = ".jpg,.jpeg,.png,.webp";

function formatSize(bytes) {
  if (!bytes && bytes !== 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(value) {
  if (!value) return "";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** XHR-based upload so we can report real progress (fetch cannot). */
function uploadWithProgress(url, formData, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      let data = null;
      try { data = JSON.parse(xhr.responseText); } catch { data = null; }
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else reject(new Error(data?.message || `Upload failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(formData);
  });
}

function validateClient(file) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    toast.error(`"${file.name}" is not a JPG, PNG or WEBP image`);
    return false;
  }
  if (file.size > MAX_FILE_SIZE) {
    toast.error(`"${file.name}" exceeds the 5MB limit`);
    return false;
  }
  if (file.size === 0) {
    toast.error(`"${file.name}" is empty`);
    return false;
  }
  return true;
}

export default function DoctorImageUpload({ profile, onUpdate }) {
  // Pending (previewed, not yet uploaded) selections per slot.
  const [pendingProfile, setPendingProfile] = useState(null);
  const [pendingLicense, setPendingLicense] = useState(null);
  const [pendingClinic, setPendingClinic] = useState([]);
  const [pendingCertificates, setPendingCertificates] = useState([]);
  const [busy, setBusy] = useState("");
  const [progress, setProgress] = useState(0);

  function makePending(file) {
    return { file, url: URL.createObjectURL(file) };
  }

  function dropPending(item) {
    URL.revokeObjectURL(item.url);
  }

  function handleSelect(slot, fileList) {
    const files = Array.from(fileList || []);
    const valid = files.filter(validateClient);
    if (!valid.length) return;
    if (slot === "profile") setPendingProfile(makePending(valid[0]));
    else if (slot === "license") setPendingLicense(makePending(valid[0]));
    else if (slot === "clinic") setPendingClinic((prev) => [...prev, ...valid.map(makePending)]);
    else if (slot === "certificate") setPendingCertificates((prev) => [...prev, ...valid.map(makePending)]);
  }

  async function uploadSlot(slot) {
    const items =
      slot === "profile" ? (pendingProfile ? [pendingProfile] : [])
      : slot === "license" ? (pendingLicense ? [pendingLicense] : [])
      : slot === "clinic" ? pendingClinic
      : pendingCertificates;
    if (!items.length) return;

    const isDocument = slot === "license" || slot === "certificate";
    const url = isDocument ? "/api/operator/documents" : "/api/operator/profile/image";
    setBusy(slot);
    setProgress(0);
    try {
      for (let i = 0; i < items.length; i++) {
        const formData = new FormData();
        formData.append("file", items[i].file);
        formData.append(isDocument ? "kind" : "category", slot === "certificate" ? "certificate" : slot);
        const data = await uploadWithProgress(url, formData, (pct) => {
          setProgress(items.length > 1 ? Math.round(((i + pct / 100) / items.length) * 100) : pct);
        });
        const payload = data?.data || {};
        if (payload.imageUrl !== undefined || payload.clinicImages !== undefined) {
          onUpdate({ imageUrl: payload.imageUrl ?? profile.imageUrl ?? "", clinicImages: payload.clinicImages ?? profile.clinicImages ?? [] });
        }
        if (payload.medicalLicenseImage !== undefined || payload.qualificationCertificates !== undefined) {
          onUpdate({
            medicalLicenseImage: payload.medicalLicenseImage ?? profile.medicalLicenseImage ?? null,
            qualificationCertificates: payload.qualificationCertificates ?? profile.qualificationCertificates ?? [],
          });
        }
      }
      items.forEach(dropPending);
      if (slot === "profile") setPendingProfile(null);
      if (slot === "license") setPendingLicense(null);
      if (slot === "clinic") setPendingClinic([]);
      if (slot === "certificate") setPendingCertificates([]);
      toast.success("Image uploaded successfully");
    } catch (err) {
      toast.error(err.message || "Upload failed");
    } finally {
      setBusy("");
      setProgress(0);
    }
  }

  async function removeImage(slot, value) {
    setBusy(`remove-${slot}`);
    try {
      let data;
      if (slot === "profile" || slot === "clinic") {
        const qs = new URLSearchParams({ category: slot });
        if (slot === "clinic") qs.set("url", value);
        const res = await fetch(`/api/operator/profile/image?${qs.toString()}`, { method: "DELETE" });
        data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || "Failed to remove image");
        onUpdate({ imageUrl: data.data?.imageUrl ?? "", clinicImages: data.data?.clinicImages ?? [] });
      } else {
        const res = await fetch(`/api/operator/documents/${value}`, { method: "DELETE" });
        data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || "Failed to remove document");
        onUpdate({
          medicalLicenseImage: data.data?.medicalLicenseImage ?? null,
          qualificationCertificates: data.data?.qualificationCertificates ?? [],
        });
      }
      toast.success("Removed successfully");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  }

  const initials = (profile.name || "D")
    .split(/\s+/).slice(0, 2).map((p) => p.charAt(0).toUpperCase()).join("");

  const license = profile.medicalLicenseImage || null;
  const certificates = profile.qualificationCertificates || [];
  const clinicImages = profile.clinicImages || [];

  const sectionCard = "rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8";
  const dropLabel =
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-blue-200 bg-blue-50/60 px-4 py-3 text-sm font-semibold text-[#123EAD] transition hover:border-[#123EAD] hover:bg-blue-50";
  const primaryBtn =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-[#123EAD] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#102A56] disabled:cursor-not-allowed disabled:opacity-60";
  const dangerBtn =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-60";

  function pendingPreview(item, onCancel) {
    return (
      <div className="flex items-center gap-4 rounded-2xl border border-blue-100 bg-blue-50/50 p-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.url} alt="Selected preview" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-800">{item.file.name}</p>
          <p className="text-xs text-slate-400">{formatSize(item.file.size)} · ready to upload</p>
        </div>
        <button type="button" onClick={onCancel} className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-red-500" aria-label="Cancel selection">
          <X size={18} />
        </button>
      </div>
    );
  }

  function progressBar() {
    if (!busy || busy.startsWith("remove-")) return null;
    return (
      <div className="mt-4" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-gradient-to-r from-[#123EAD] to-[#38BDF8] transition-all duration-200" style={{ width: `${progress}%` }} />
        </div>
        <p className="mt-2 text-xs font-medium text-[#123EAD]">Uploading… {progress}%</p>
      </div>
    );
  }

  return (
    <section className={sectionCard}>
      <div className="mb-2 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <ImagePlus size={22} />
        </div>
        <div>
          <h2 className="font-bold text-[#102A56]">Profile &amp; Document Images</h2>
          <p className="text-xs text-slate-500">JPG, JPEG, PNG or WEBP · maximum 5MB per file</p>
        </div>
      </div>

      {/* ---- Profile picture ---- */}
      <div className="mt-7 border-b border-slate-100 pb-7">
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800"><Camera size={16} className="text-[#123EAD]" /> Profile Picture</h3>
        <p className="mt-1 text-xs leading-5 text-slate-400">Shown on your public profile and doctor listings.</p>
        <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="h-28 w-28 shrink-0 overflow-hidden rounded-3xl bg-gradient-to-br from-[#102A56] to-[#123EAD] shadow-lg shadow-blue-900/10">
            {pendingProfile ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={pendingProfile.url} alt="Profile preview" className="h-full w-full object-cover" />
            ) : profile.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.imageUrl} alt={profile.name || "Doctor"} className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-3xl font-bold text-white">{initials}</span>
            )}
          </div>
          <div className="space-y-3">
            <label className={dropLabel} htmlFor="profile-image-input">
              <Upload size={17} /> {profile.imageUrl ? "Replace picture" : "Upload picture"}
            </label>
            <input id="profile-image-input" type="file" accept={ACCEPT} className="hidden" disabled={!!busy}
              onChange={(e) => { handleSelect("profile", e.target.files); e.target.value = ""; }} />
            {profile.imageUrl && !pendingProfile && (
              <button type="button" disabled={busy === "remove-profile"} onClick={() => removeImage("profile")} className={dangerBtn}>
                {busy === "remove-profile" ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />} Remove
              </button>
            )}
            <p className="text-xs text-slate-400">Select an image to preview it before uploading.</p>
          </div>
        </div>
        {pendingProfile && (
          <div className="mt-4 space-y-3">
            {pendingPreview(pendingProfile, () => { dropPending(pendingProfile); setPendingProfile(null); })}
            <button type="button" className={primaryBtn} disabled={!!busy} onClick={() => uploadSlot("profile")}>
              {busy === "profile" ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
              {busy === "profile" ? "Uploading…" : "Upload profile picture"}
            </button>
          </div>
        )}
        {busy === "profile" && progressBar()}
      </div>

      {/* ---- Clinic / hospital images ---- */}
      <div className="mt-7 border-b border-slate-100 pb-7">
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800"><Building2 size={16} className="text-[#123EAD]" /> Clinic / Hospital Images</h3>
        <p className="mt-1 text-xs leading-5 text-slate-400">Photos of your chamber or hospital. Up to 10 images.</p>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {clinicImages.map((img) => (
            <div key={img.url} className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={img.name || "Clinic"} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
              <button type="button" disabled={busy === "remove-clinic"} onClick={() => removeImage("clinic", img.url)}
                className="absolute right-2 top-2 rounded-lg bg-white/90 p-1.5 text-red-500 shadow transition hover:bg-red-50 disabled:opacity-60"
                aria-label="Remove clinic image">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
          <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-slate-400 transition hover:border-[#123EAD] hover:text-[#123EAD]" htmlFor="clinic-image-input">
            <ImagePlus size={26} />
            <span className="px-2 text-center text-xs font-semibold">Add clinic image</span>
          </label>
          <input id="clinic-image-input" type="file" accept={ACCEPT} multiple className="hidden" disabled={!!busy}
            onChange={(e) => { handleSelect("clinic", e.target.files); e.target.value = ""; }} />
        </div>
        {pendingClinic.length > 0 && (
          <div className="mt-4 space-y-3">
            {pendingClinic.map((item) => (
              <div key={item.url}>{pendingPreview(item, () => { dropPending(item); setPendingClinic((prev) => prev.filter((p) => p !== item)); })}</div>
            ))}
            <button type="button" className={primaryBtn} disabled={!!busy} onClick={() => uploadSlot("clinic")}>
              {busy === "clinic" ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
              {busy === "clinic" ? "Uploading…" : `Upload ${pendingClinic.length} image${pendingClinic.length > 1 ? "s" : ""}`}
            </button>
          </div>
        )}
        {busy === "clinic" && progressBar()}
      </div>

      {/* ---- Private documents ---- */}
      <div className="mt-7">
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800"><ShieldCheck size={16} className="text-[#123EAD]" /> Medical License &amp; Certificates</h3>
        <p className="mt-1 flex items-start gap-1.5 text-xs leading-5 text-slate-400">
          <ShieldCheck size={14} className="mt-0.5 shrink-0 text-emerald-500" />
          Stored privately in our secure document storage — never published as a public link. Only you and platform admins can view them, for verification.
        </p>

        {/* License */}
        <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-700"><IdCard size={16} className="text-[#123EAD]" /> Medical License Image</p>
          {license ? (
            <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-100">
              <FileText size={18} className="shrink-0 text-[#123EAD]" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-800">{license.fileName}</p>
                <p className="text-xs text-slate-400">{formatSize(license.size)} · uploaded {formatDate(license.uploadedAt)}</p>
              </div>
              <a href={`/api/operator/documents/${license.documentId}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#123EAD] transition hover:bg-blue-100">
                <Eye size={14} /> View
              </a>
              <button type="button" disabled={busy === "remove-license"} onClick={() => removeImage("license", license.documentId)} className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-60">
                <Trash2 size={14} /> Remove
              </button>
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-400">No license image uploaded yet.</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <label className={dropLabel} htmlFor="license-image-input">
              <Upload size={16} /> {license ? "Replace license image" : "Upload license image"}
            </label>
            <input id="license-image-input" type="file" accept={ACCEPT} className="hidden" disabled={!!busy}
              onChange={(e) => { handleSelect("license", e.target.files); e.target.value = ""; }} />
          </div>
          {pendingLicense && (
            <div className="mt-3 space-y-3">
              {pendingPreview(pendingLicense, () => { dropPending(pendingLicense); setPendingLicense(null); })}
              <button type="button" className={primaryBtn} disabled={!!busy} onClick={() => uploadSlot("license")}>
                {busy === "license" ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                {busy === "license" ? "Uploading…" : "Upload license privately"}
              </button>
            </div>
          )}
          {busy === "license" && progressBar()}
        </div>

        {/* Certificates */}
        <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-700"><Award size={16} className="text-[#123EAD]" /> Qualification Certificates <span className="font-normal text-slate-400">(up to 10)</span></p>
          <div className="mt-3 space-y-2">
            {certificates.length === 0 && !pendingCertificates.length && (
              <p className="text-xs text-slate-400">No certificates uploaded yet.</p>
            )}
            {certificates.map((cert) => (
              <div key={cert.documentId} className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-100">
                <FileText size={18} className="shrink-0 text-[#123EAD]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">{cert.fileName}</p>
                  <p className="text-xs text-slate-400">{formatSize(cert.size)} · uploaded {formatDate(cert.uploadedAt)}</p>
                </div>
                <a href={`/api/operator/documents/${cert.documentId}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#123EAD] transition hover:bg-blue-100">
                  <Eye size={14} /> View
                </a>
                <button type="button" disabled={busy === `remove-${cert.documentId}`} onClick={() => removeImage("certificate", cert.documentId)} className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-60">
                  <Trash2 size={14} /> Remove
                </button>
              </div>
            ))}
          </div>
          <label className={`${dropLabel} mt-3`} htmlFor="certificate-input">
            <Upload size={16} /> Add certificates
          </label>
          <input id="certificate-input" type="file" accept={ACCEPT} multiple className="hidden" disabled={!!busy}
            onChange={(e) => { handleSelect("certificate", e.target.files); e.target.value = ""; }} />
          {pendingCertificates.length > 0 && (
            <div className="mt-3 space-y-3">
              {pendingCertificates.map((item) => (
                <div key={item.url}>{pendingPreview(item, () => { dropPending(item); setPendingCertificates((prev) => prev.filter((p) => p !== item)); })}</div>
              ))}
              <button type="button" className={primaryBtn} disabled={!!busy} onClick={() => uploadSlot("certificate")}>
                {busy === "certificate" ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                {busy === "certificate" ? "Uploading…" : `Upload ${pendingCertificates.length} certificate${pendingCertificates.length > 1 ? "s" : ""} privately`}
              </button>
            </div>
          )}
          {busy === "certificate" && progressBar()}
        </div>
      </div>
    </section>
  );
}
