import React from 'react';
import Hero from '@/components/home/Hero';
import Departments from '@/components/home/Departments';
import FeatherdDoctors from '@/components/home/FeaturedDoctors';
import HowItWorks from '@/components/home/HowItWorks';
import TrustSection from '@/components/home/TrustSection';
import AIAssistant from '@/components/home/AIAssistant';

const page = () => {
  return (
    <div>
      <Hero />
      <Departments />
      <FeatherdDoctors />
      <HowItWorks />
      <TrustSection />
      <AIAssistant /> 
    </div>
  );
};

export default page;