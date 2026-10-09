'use client';

import React from 'react';
import { useLenis } from '@/hooks/useLenis';
import { Hero } from '@/sections/Hero';
import { CinematicExperience } from '@/components/cinematic/CinematicExperience';
import { BrandsMotionStrip } from '@/components/ui/BrandsMotionStrip';
import { ServicesGrid } from '@/components/sections/services-grid';
import { Work } from '@/sections/Work';
import { About } from '@/sections/About';
import { Contact } from '@/sections/Contact';
import { Footer } from '@/sections/Footer';

export default function Home() {
  // Initialize Lenis smooth scroll coordinated with GSAP ticker
  useLenis();

  return (
    <>
      <main id="main-content">
        <Hero />
        <CinematicExperience />
        <BrandsMotionStrip />
        <ServicesGrid />
        <Work />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
