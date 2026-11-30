"use client"

import { usePathname, useRouter } from "next/navigation"
import { useCallback, type MouseEvent } from "react"

import { getDirection, localizedContentPath } from "@/lib/locale"
import { getRevealOrigin, runViewTransitionReveal } from "@/lib/viewTransition"
import { useLanguage } from "@/providers/LanguageProvider"

/**
 * Shared language-switch logic used by the header toggle and the first-visit popup.
 * Navigates to the localized version of the page when one exists, otherwise swaps the
 * language in place. The change is revealed with a circular view transition.
 */
export function useLanguageSwitch() {
  const { language, setLanguage } = useLanguage()
  const pathname = usePathname()
  const router = useRouter()

  const switchLanguage = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      const nextLang = language === "en" ? "fa" : "en"
      const { x, y } = getRevealOrigin(event)

      void runViewTransitionReveal(x, y, () => {
        const destination = localizedContentPath(pathname, nextLang)

        if (destination && destination !== pathname) {
          router.push(destination)
          return
        }

        setLanguage(nextLang)

        // Update the document inside the transition so the reveal shows the new direction.
        document.documentElement.lang = nextLang
        document.documentElement.dir = getDirection(nextLang)
      })
    },
    [language, pathname, router, setLanguage]
  )

  return { language, switchLanguage }
}
