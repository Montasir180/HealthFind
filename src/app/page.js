import React, { Suspense } from 'react';
import Hero from '@/components/home/Hero';
import Departments from '@/components/home/Departments';
import FeatherdDoctors from '@/components/home/FeaturedDoctors';
import HowItWorks from '@/components/home/HowItWorks';
import TrustSection from '@/components/home/TrustSection';
import AIAssistant from '@/components/home/AIAssistant';
import { getApprovedDoctors } from '@/lib/public-doctors';

async function FeaturedDoctorsSection() {
  const doctors = await getApprovedDoctors();
  const featured = doctors.slice(0, 4).map((doctor) => ({
    ...doctor,
    experience: `${doctor.experience || 0} Years Experience`,
  }));
  return <FeatherdDoctors doctors={featured} />;
}

const page = () => {
  return (
    <div>
      <Hero />
      <Departments />
      <Suspense fallback={null}>
        <FeaturedDoctorsSection />
      </Suspense>
      <HowItWorks />
      <TrustSection />
      <AIAssistant />
    </div>
  );
};

export default page;
