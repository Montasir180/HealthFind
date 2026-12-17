import React from 'react';
import Hero from '@/components/home/Hero';
import Departments from '@/components/home/Departments';
import FeatherdDoctors from '@/components/home/FeaturedDoctors';
import HowItWorks from '@/components/home/HowItWorks';

const page = () => {
  return (
    <div>
      <Hero />
      <Departments />
      <FeatherdDoctors />
      <HowItWorks />
    </div>
  );
};

export default page;