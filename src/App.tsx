import Navigation from './components/Navigation'
import SkipLink from './components/SkipLink'
import { LenisProvider } from './hooks/useLenis'
import AboutSection from './sections/AboutSection'
import ContactSection from './sections/ContactSection'
import Footer from './sections/Footer'
import HeroSection from './sections/HeroSection'
import ServicesSection from './sections/ServicesSection'
import SpiralExperienceSection from './sections/SpiralExperienceSection'
import WorkSection from './sections/WorkSection'

export default function App() {
  return (
    <LenisProvider>
      <SkipLink />
      <div
        data-slot="3d-layer"
        aria-hidden="true"
        style={{ position: 'fixed', inset: 0, zIndex: 'var(--z-3d-global)', pointerEvents: 'none' }}
      />
      <Navigation />
      <main id="main-content" tabIndex={-1}>
        <HeroSection />
        <SpiralExperienceSection />
        <ServicesSection />
        <WorkSection />
        <AboutSection />
        <ContactSection />
      </main>
      <Footer />
    </LenisProvider>
  )
}
