import { createElement, useEffect, useRef, useState, type ReactNode } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { LenisContext } from '../context/LenisContext'
import { useReducedMotion } from './useReducedMotion'

export function useLenis(): Lenis | null {
  const prefersReduced = useReducedMotion()
  const lenisRef = useRef<Lenis | null>(null)
  const [lenis, setLenis] = useState<Lenis | null>(null)

  useEffect(() => {
    let instance: Lenis | null = null
    let isActive = true

    try {
      instance = new Lenis({
        // GSAP owns the only animation frame loop for Lenis.
        autoRaf: false,
        lerp: prefersReduced ? 1 : 0.1,
        smoothWheel: !prefersReduced,
      })
      lenisRef.current = instance
      queueMicrotask(() => {
        if (isActive) {
          setLenis(instance)
        }
      })

      const onFrame = (time: number) => {
        // GSAP ticker time is seconds; Lenis expects milliseconds.
        instance?.raf(time * 1000)
      }

      instance.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(onFrame)
      gsap.ticker.lagSmoothing(0)
      ScrollTrigger.refresh()

      return () => {
        isActive = false
        gsap.ticker.remove(onFrame)
        instance?.off('scroll', ScrollTrigger.update)
        instance?.destroy()
        lenisRef.current = null
        setLenis(null)
      }
    } catch {
      lenisRef.current = null
      queueMicrotask(() => {
        if (isActive) {
          setLenis(null)
        }
      })
      return undefined
    }
  }, [prefersReduced])

  return lenis
}

export function LenisProvider({ children }: { children: ReactNode }) {
  const lenis = useLenis()

  return createElement(LenisContext.Provider, { value: lenis }, children)
}
