"use client"

import { useTranslation } from "@/hooks/useTranslation"

/**
 * Centered loading indicator: a two-tone ring that follows the accent theme.
 * Announced to screen readers via role="status"; falls back to a gentle pulse
 * when the user prefers reduced motion.
 */
export function Loading() {
  const t = useTranslation()

  return (
    <div role="status" aria-live="polite" className="flex min-h-75 items-center justify-center">
      <div className="relative size-14">
        {/* Static track */}
        <div className="absolute inset-0 rounded-full border-4 border-zinc-200 dark:border-zinc-800" />
        {/* Spinning arc */}
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-accent-600 motion-reduce:animate-pulse dark:border-t-accent-400" />
      </div>
      <span className="sr-only">{t.isRTL ? "در حال بارگذاری…" : "Loading…"}</span>
    </div>
  )
}

export default Loading
