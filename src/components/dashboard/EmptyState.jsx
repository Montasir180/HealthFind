import Link from "next/link";

export default function EmptyState({ icon: Icon, title, description, actionHref, actionLabel }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
      {Icon && <Icon size={38} className="mx-auto text-slate-300" />}
      <h3 className="mt-4 font-bold text-slate-700">{title}</h3>
      {description && (
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">{description}</p>
      )}
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#123EAD] px-5 py-3 text-sm font-semibold text-white hover:bg-[#102A56]"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
