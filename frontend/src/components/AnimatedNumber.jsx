import React, { useEffect, useState } from 'react'

export function AnimatedNumber({ value, duration = 550 }) {
  const numericTarget = Number(value)
  const isValid = Number.isFinite(numericTarget)
  const [display, setDisplay] = useState(isValid ? numericTarget : value)

  useEffect(() => {
    if (!isValid) {
      setDisplay(value)
      return
    }
    let rafId = null
    const startVal = Number.isFinite(Number(display)) ? Number(display) : 0
    const diff = numericTarget - startVal
    if (diff === 0) return
    const startTime = performance.now()

    const step = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(startVal + diff * eased))
      if (progress < 1) {
        rafId = requestAnimationFrame(step)
      }
    }

    rafId = requestAnimationFrame(step)
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [numericTarget, isValid, duration])

  return <>{isValid ? display : value ?? '—'}</>
}
