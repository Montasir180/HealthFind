import { Suspense } from "react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import BookingForm from "@/components/doctors/BookingForm";
import { getApprovedDoctor, getBookableDates } from "@/lib/public-doctors";
import { auth } from "@/lib/auth";

export const metadata = {
  title: "Book Appointment | HealthFind",
};

async function BookAppointment({ params, searchParams }) {
  const { id } = await params;
  const query = await searchParams;

  const doctor = await getApprovedDoctor(id);

  if (!doctor) {
    notFound();
  }

  const dates = await getBookableDates(id);

  const session = await auth.api.getSession({ headers: await headers() });
  const patient =
    session && session.user.role === "patient"
      ? { name: session.user.name, email: session.user.email }
      : null;

  return (
    <BookingForm
      doctor={doctor}
      dates={dates}
      patient={patient}
      initialDate={query.date || ""}
      initialSlot={query.slot || ""}
    />
  );
}

export default function BookAppointmentPage({ params, searchParams }) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[60vh] items-center justify-center bg-[#F8FAFC] px-6">
          <p className="text-sm font-medium text-slate-500">
            Loading booking form...
          </p>
        </main>
      }
    >
      <BookAppointment params={params} searchParams={searchParams} />
    </Suspense>
  );
}
