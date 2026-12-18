import { Suspense } from "react";
import { notFound } from "next/navigation";
import { doctors } from "@/lib/doctors";
import BookingForm from "@/components/doctors/BookingForm";

export const metadata = {
  title: "Book Appointment | HealthFind",
};

async function BookAppointment({ params, searchParams }) {
  const { id } = await params;
  const query = await searchParams;

  const doctor = doctors.find((item) => item.id === id);

  if (!doctor) {
    notFound();
  }

  const selectedDay = query.day || doctor.availableDays[0];
  const selectedSlot = query.slot || "";

  return (
    <BookingForm
      doctor={doctor}
      selectedDay={selectedDay}
      selectedSlot={selectedSlot}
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
