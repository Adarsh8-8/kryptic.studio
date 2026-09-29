import { lazy, Suspense, useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import FeatureCard from '../components/FeatureCard'
import { features } from '../data/features'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useWebGLSupport } from '../hooks/useWebGLSupport'
import SpiralErrorBoundary from '../three/SpiralErrorBoundary'

const SpiralCanvas = lazy(() => import('../three/SpiralCanvas'))

export default function SpiralExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const cardsRef = useRef<HTMLElement[]>([])
  const activeCardRef = useRef(0)
  const prefersReduced = useReducedMotion()
  const webGLSupported = useWebGLSupport()

  useEffect(() => {
    const cards = cardsRef.current.filter(Boolean)

    if (!cards.length) {
      return undefined
    }

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set(cards, { opacity: 1, y: 0, scale: 1 })
        return
      }

      gsap.set(cards, { opacity: 0, y: 0, scale: 1 })
      gsap.set(cards[0], { opacity: 1 })
      activeCardRef.current = 0

      const trigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const nextIndex = Math.min(features.length - 1, Math.floor(self.progress * features.length))
          const previousIndex = activeCardRef.current

          if (nextIndex === previousIndex) {
            return
          }

          gsap.killTweensOf([cards[previousIndex], cards[nextIndex]])
          gsap.to(cards[previousIndex], {
            opacity: 0,
            y: nextIndex > previousIndex ? -24 : 24,
            scale: 0.98,
            duration: 0.28,
            ease: 'power2.in',
          })
          gsap.fromTo(
            cards[nextIndex],
            { opacity: 0, y: nextIndex > previousIndex ? 32 : -32, scale: 0.98 },
            { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'power3.out' },
          )
          activeCardRef.current = nextIndex
        },
      })

      return () => trigger.kill()
    }, sectionRef)

    return () => ctx.revert()
  }, [prefersReduced])

  return (
    <section id="spiral-experience" ref={sectionRef} className="spiral-experience">
      <div data-slot="spiral-canvas" className="spiral-experience__canvas">
        {webGLSupported && (
          <SpiralErrorBoundary>
            <Suspense fallback={null}>
              <SpiralCanvas />
            </Suspense>
          </SpiralErrorBoundary>
        )}
      </div>
      <div data-slot="spiral-content" className="spiral-experience__content">
        <div className="spiral-experience__template-stage">
          <h2 className="spiral-experience__heading">What We Do</h2>
          {features.map((feature, index) => (
            <FeatureCard
              key={feature.id}
              ref={(element) => {
                if (element) {
                  cardsRef.current[index] = element
                }
              }}
              title={feature.title}
              description={feature.description}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
