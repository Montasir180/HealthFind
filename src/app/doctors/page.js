import DoctorListing from "@/components/doctors/DoctorListing";

export const metadata = {
  title: "Find Doctors | HealthFind",
  description: "Find experienced doctors and book your appointment.",
};

export default function DoctorsPage() {
  return <DoctorListing />;
}