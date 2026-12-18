import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6">
      <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-lg">
        <h1 className="text-5xl font-bold text-[#123EAD]">
          403
        </h1>

        <h2 className="mt-5 text-2xl font-bold text-[#102A56]">
          Access Denied
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          You don&apos;t have permission to access this dashboard.
        </p>

        <Link
          href="/"
          className="mt-7 inline-block rounded-xl bg-[#123EAD] px-6 py-3 font-semibold text-white hover:bg-[#102A56]"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}