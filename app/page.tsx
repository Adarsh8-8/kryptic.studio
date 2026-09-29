'use client';

import React from 'react';
import { useLenis } from '@/hooks/useLenis';
import { Navigation } from '@/components/navigation/Navigation';
import { Hero } from '@/sections/Hero';
import { CinematicExperience } from '@/components/cinematic/CinematicExperience';
import { Services } from '@/sections/Services';
import { Work } from '@/sections/Work';
import { About } from '@/sections/About';
import { Contact } from '@/sections/Contact';
import { Footer } from '@/sections/Footer';

export default function Home() {
  // Initialize Lenis smooth scroll coordinated with GSAP ticker
  useLenis();

  return (
    <>
      <Navigation />
      <main id="main-content">
        <Hero />
        <CinematicExperience />
        <Services />
        <Work />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
