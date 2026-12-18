import Link from "next/link";
import { Clock, ShieldCheck } from "lucide-react";

export default function RegistrationPendingPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-4">

      <div className="max-w-lg w-full rounded-3xl bg-white border border-slate-100 shadow-xl p-10 text-center">

        <div className="mx-auto w-20 h-20 rounded-full bg-amber-50 flex items-center justify-center text-amber-500">
          <Clock size={38} />
        </div>

        <h1 className="text-3xl font-bold text-[#102A56] mt-7">
          Registration Under Review
        </h1>

        <p className="text-slate-500 leading-7 mt-4">
          Thank you for registering with HealthFind.
          Your information is currently being reviewed by
          our administration team.
        </p>

        <div className="mt-6 rounded-xl bg-blue-50 p-4 text-sm text-blue-800 flex gap-3 text-left">

          <ShieldCheck size={22} className="shrink-0" />

          <p>
            You will receive access to your Operator Dashboard
            once your registration has been approved.
          </p>

        </div>

        <Link
          href="/"
          className="inline-block mt-8 rounded-xl bg-[#123EAD] px-7 py-3.5 font-semibold text-white hover:bg-[#102A56] transition"
        >
          Back to Homepage
        </Link>

      </div>

    </main>
  );
}