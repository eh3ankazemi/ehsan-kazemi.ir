"use client"

import { useEffect, useState } from "react"

/**
 * Thin progress bar at the bottom of the header showing how much of the article has been read.
 * The bar fills from the inline-start edge, so it runs right-to-left on Persian pages.
 */
export function ScrollProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const updateProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight

      // Short pages have nothing to scroll; avoid dividing by zero
      const value = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0

      setProgress(Math.min(100, Math.max(0, value)))
    }

    window.addEventListener("scroll", updateProgress, { passive: true })
    window.addEventListener("resize", updateProgress)
    updateProgress()

    return () => {
      window.removeEventListener("scroll", updateProgress)
      window.removeEventListener("resize", updateProgress)
    }
  }, [])

  return (
    <div aria-hidden className="absolute inset-x-0 bottom-0 h-0.5">
      <div
        className="h-full rounded-e-full bg-accent-500 transition-[width] duration-100 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}
