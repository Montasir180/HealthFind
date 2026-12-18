import { Suspense } from "react";
import { notFound } from "next/navigation";
import { doctors } from "@/lib/doctors";
import DoctorProfile from "@/components/doctors/DoctorProfile";

export async function generateMetadata({ params }) {
  "use cache";
  const { id } = await params;
  const doctor = doctors.find((item) => item.id === id);

  return {
    title: doctor
      ? `${doctor.name} | HealthFind`
      : "Doctor Not Found | HealthFind",
  };
}

async function DoctorDetails({ params }) {
  const { id } = await params;

  const doctor = doctors.find((item) => item.id === id);

  if (!doctor) {
    notFound();
  }

  return <DoctorProfile doctor={doctor} />;
}

export default function DoctorDetailsPage({ params }) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[60vh] items-center justify-center bg-[#F8FAFC] px-6">
          <p className="text-sm font-medium text-slate-500">
            Loading doctor profile...
          </p>
        </main>
      }
    >
      <DoctorDetails params={params} />
    </Suspense>
  );
}
