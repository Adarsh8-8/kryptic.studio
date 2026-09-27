import { createElement, useEffect, useRef, useState, type ReactNode } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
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
        instance?.raf(time)
      }

      gsap.ticker.add(onFrame)
      gsap.ticker.lagSmoothing(0)

      return () => {
        isActive = false
        gsap.ticker.remove(onFrame)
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
