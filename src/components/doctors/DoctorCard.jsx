import Image from "next/image";
import Link from "next/link";
import {
  Star,
  MapPin,
  BriefcaseMedical,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
} from "lucide-react";

export default function DoctorCard({ doctor }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl">
      <div className="flex gap-4">
        {/* Doctor Image */}
        <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-[#E0F2FE]">
          {doctor.image ? (
            <Image
              src={doctor.image}
              alt={doctor.name}
              fill
              sizes="112px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-[#123EAD]">
              {doctor.name.replace(/^Dr\.\s*/i, "").split(/\s+/).slice(0, 2).map((p) => p.charAt(0)).join("")}
            </div>
          )}
        </div>

        {/* Doctor Information */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1">
            <h3 className="font-bold text-[#102A56]">
              {doctor.name}
            </h3>

            <BadgeCheck size={17} className="text-[#123EAD]" />
          </div>

          <p className="mt-1 text-sm text-[#123EAD]">
            {doctor.specialty}
          </p>

          {doctor.rating ? (
            <div className="mt-3 flex items-center gap-1 text-sm">
              <Star size={15} className="fill-amber-400 text-amber-400" />
              <span className="font-semibold text-slate-800">
                {doctor.rating}
              </span>
              <span className="text-slate-400">
                ({doctor.reviews} reviews)
              </span>
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-400">No ratings yet</p>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="my-5 grid grid-cols-2 gap-3 border-y border-slate-100 py-4">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <BriefcaseMedical size={17} className="text-[#123EAD]" />
          {doctor.experience} years
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-500">
          <MapPin size={17} className="text-[#123EAD]" />
          {doctor.location}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-slate-400">Consultation Fee</p>
          <p className="mt-1 text-xl font-bold text-[#102A56]">
            {doctor.fee ? `৳${doctor.fee}` : "—"}
          </p>
        </div>

        <div className="text-right">
          <span
            className={`mb-3 inline-flex items-center gap-1 text-xs font-semibold ${
              doctor.available ? "text-emerald-600" : "text-rose-500"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                doctor.available ? "bg-emerald-500" : "bg-rose-500"
              }`}
            />
            {doctor.available ? "Available" : "Unavailable"}
          </span>

          <Link
            href={`/doctors/${doctor.id}`}
            className="flex items-center gap-2 rounded-lg bg-[#123EAD] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#102A56]"
          >
            View Profile
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}