import { useEffect, useState } from 'react'

const motionQuery =
  typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null

export function useReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState(motionQuery?.matches ?? false)

  useEffect(() => {
    if (!motionQuery) {
      return undefined
    }

    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReduced(event.matches)
    }

    motionQuery.addEventListener('change', handleChange)
    return () => motionQuery.removeEventListener('change', handleChange)
  }, [])

  return prefersReduced
}
