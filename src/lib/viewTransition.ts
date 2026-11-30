import type { MouseEvent } from "react"

/**
 * Returns the point a circular reveal should start from.
 * Keyboard (or programmatic) activations have `detail === 0` and report (0, 0) as their
 * position, so fall back to the center of the element.
 */
export function getRevealOrigin(event: MouseEvent<HTMLElement>): { x: number; y: number } {
  const { clientX, clientY, currentTarget, detail } = event

  if (detail === 0 || (clientX === 0 && clientY === 0)) {
    const rect = currentTarget.getBoundingClientRect()
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
  }

  return { x: clientX, y: clientY }
}

/**
 * Runs `apply` inside a circular view-transition reveal centered at (x, y).
 * Applies immediately when the browser has no View Transitions API or the user
 * prefers reduced motion.
 *
 * Returns a promise that resolves once the transition has fully finished. Callers should
 * defer other state changes (e.g. closing a menu) until then, since updates made while the
 * transition is in flight are hidden inside its frozen before/after snapshots.
 *
 * The promise never rejects: the browser skips a transition (and rejects its internal
 * promises) when, for example, another transition starts or the tab is hidden. That is
 * not an error for callers, so it is swallowed here instead of surfacing as an
 * "Uncaught (in promise)" message.
 */
export function runViewTransitionReveal(x: number, y: number, apply: () => void): Promise<void> {
  const prefersReducedMotion =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

  if (typeof document === "undefined" || !document.startViewTransition || prefersReducedMotion) {
    apply()
    return Promise.resolve()
  }

  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  )

  const transition = document.startViewTransition(() => {
    apply()
  })

  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`],
        },
        {
          duration: 500,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)",
        }
      )
    })
    .catch(() => {
      // Transition was skipped before it could animate – the change is already applied.
    })

  return transition.finished.catch(error => {
    // A skipped transition rejects with an AbortError; anything else is a real bug in `apply`.
    if (!(error instanceof DOMException && error.name === "AbortError")) {
      console.error("View transition failed:", error)
    }
  })
}
