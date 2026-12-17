import { notFound } from "next/navigation";
import { doctors } from "@/lib/doctors";
import BookingForm from "@/components/doctors/BookingForm";

export const metadata = {
  title: "Book Appointment | HealthFind",
};

export default async function BookAppointmentPage({ params, searchParams }) {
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