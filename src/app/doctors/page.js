import { Suspense } from "react";
import DoctorListing from "@/components/doctors/DoctorListing";
import { getApprovedDoctors } from "@/lib/public-doctors";

export const metadata = {
  title: "Find Doctors | HealthFind",
  description: "Find experienced doctors and book your appointment.",
};

async function DoctorListingLoader() {
  const doctors = await getApprovedDoctors();
  return <DoctorListing doctors={doctors} />;
}

export default function DoctorsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[60vh] items-center justify-center bg-[#F8FAFC] px-6">
          <p className="text-sm font-medium text-slate-500">Loading doctors...</p>
        </main>
      }
    >
      <DoctorListingLoader />
    </Suspense>
  );
}
