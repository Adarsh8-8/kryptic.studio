import { useEffect, useState } from 'react'

export function useWebGLSupport(): boolean {
  const [supported, setSupported] = useState(true)

  useEffect(() => {
    let isActive = true

    try {
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
      queueMicrotask(() => {
        if (isActive) {
          setSupported(Boolean(context))
        }
      })
    } catch {
      queueMicrotask(() => {
        if (isActive) {
          setSupported(false)
        }
      })
    }

    return () => {
      isActive = false
    }
  }, [])

  return supported
}
