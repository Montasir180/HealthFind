import { Suspense } from "react";
import { notFound } from "next/navigation";
import DoctorProfile from "@/components/doctors/DoctorProfile";
import { getApprovedDoctor, getBookableDates, nextDateKeyForWeekday } from "@/lib/public-doctors";
import { getDatabase } from "@/lib/db";

async function getDoctorName(id) {
  "use cache";
  const db = await getDatabase();
  const doctor = await db
    .collection("doctors")
    .findOne(
      { userId: id, verificationStatus: "approved", isActive: true },
      { projection: { name: 1 } }
    );
  return doctor?.name || null;
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const name = await getDoctorName(id);

  return {
    title: name ? `${name} | HealthFind` : "Doctor Not Found | HealthFind",
  };
}

async function DoctorDetails({ params }) {
  const { id } = await params;

  const doctor = await getApprovedDoctor(id);

  if (!doctor) {
    notFound();
  }

  const dates = await getBookableDates(id);
  const nextDateByDay = Object.fromEntries(
    doctor.availableDays.map((day) => [day, nextDateKeyForWeekday(dates, day)])
  );

  return <DoctorProfile doctor={{ ...doctor, nextDateByDay }} />;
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
