'use client';

import React from 'react';
import HeroSection from './home/HeroSection';
import FeaturedProducts from './home/FeaturedProducts';
import LiveAuction from './home/LiveAuction';

const HomePage = () => {
 

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-950 via-amber-900/10 to-amber-950">
      <HeroSection />
      {/* <LiveAuction /> */}
      <FeaturedProducts />
      
 
      
    </div>
  );
};

export default HomePage;