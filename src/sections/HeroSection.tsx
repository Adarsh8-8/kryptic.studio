import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useLenisContext } from '../context/LenisContext'
import { useReducedMotion } from '../hooks/useReducedMotion'

const HEADLINE = 'Advertising Built for the Modern World'
const SUBTITLE =
  'Kryptic.studio is an independent creative studio producing campaigns, films, and brand visuals for ambitious brands.'

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const headlineRef = useRef<HTMLHeadingElement>(null)
  const subtitleRef = useRef<HTMLParagraphElement>(null)
  const ctaRef = useRef<HTMLButtonElement>(null)
  const lenis = useLenisContext()
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    const elements = [headlineRef.current, subtitleRef.current, ctaRef.current]
    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set(elements, { opacity: 1, y: 0 })
        return
      }

      gsap
        .timeline({ delay: 0.2 })
        .fromTo(headlineRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' })
        .fromTo(subtitleRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
        .fromTo(ctaRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '-=0.3')
    }, sectionRef)

    return () => ctx.revert()
  }, [prefersReduced])

  const handleCtaClick = () => {
    const contactSection = document.getElementById('contact')

    if (!contactSection) {
      return
    }

    if (lenis) {
      lenis.scrollTo(contactSection)
      return
    }

    contactSection.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section id="hero" ref={sectionRef} className="hero">
      <div data-slot="3d-layer" aria-hidden="true" className="hero__3d-slot" />
      <div className="hero__content">
        <h1 ref={headlineRef} className="hero__headline">
          {HEADLINE}
        </h1>
        <p ref={subtitleRef} className="hero__subtitle">
          {SUBTITLE}
        </p>
        <button ref={ctaRef} type="button" className="hero__cta" onClick={handleCtaClick}>
          Talk to Our Team
        </button>
      </div>
    </section>
  )
}
