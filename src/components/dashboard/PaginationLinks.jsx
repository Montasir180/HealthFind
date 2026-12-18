import Link from "next/link";

/**
 * Server-side pagination links. buildHref(page) must return the URL for
 * that page, preserving active filters.
 */
export default function PaginationLinks({ page, totalPages, buildHref }) {
  if (totalPages <= 1) return null;

  const linkClass =
    "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-700";

  return (
    <div className="flex items-center justify-between">
      <p className="text-sm text-slate-400">
        Page {page} of {totalPages}
      </p>
      <div className="flex gap-2">
        {page > 1 && (
          <Link href={buildHref(page - 1)} className={linkClass}>
            Previous
          </Link>
        )}
        {page < totalPages && (
          <Link href={buildHref(page + 1)} className={linkClass}>
            Next
          </Link>
        )}
      </div>
    </div>
  );
}
