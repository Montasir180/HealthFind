import { notFound } from "next/navigation";
import { doctors } from "@/lib/doctors";
import DoctorProfile from "@/components/doctors/DoctorProfile";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const doctor = doctors.find((item) => item.id === id);

  return {
    title: doctor
      ? `${doctor.name} | HealthFind`
      : "Doctor Not Found | HealthFind",
  };
}

export default async function DoctorDetailsPage({ params }) {
  const { id } = await params;

  const doctor = doctors.find((item) => item.id === id);

  if (!doctor) {
    notFound();
  }

  return <DoctorProfile doctor={doctor} />;
}