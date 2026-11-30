"use client"

import { usePathname } from "next/navigation"
import { useEffect } from "react"
import { languageForPath } from "@/lib/locale"
import { useLanguage } from "@/providers/LanguageProvider"

/**
 * Keeps the saved language in step with the page being viewed: opening a `.Persian`
 * detail page switches the site to Persian, opening its English twin switches to English.
 * Renders nothing.
 */
export function UrlCheckerProvider() {
  const pathname = usePathname()
  const { language, loaded, setLanguage } = useLanguage()

  // null for routes that have no translated twin (home, lists, …).
  const routeLanguage = languageForPath(pathname)

  useEffect(() => {
    if (!loaded || !routeLanguage) return
    if (language !== routeLanguage) setLanguage(routeLanguage)
  }, [language, loaded, routeLanguage, setLanguage])

  return null
}
