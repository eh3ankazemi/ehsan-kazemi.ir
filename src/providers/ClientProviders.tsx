"use client"

import { useEffect } from "react"
import { useTranslation } from "@/hooks/useTranslation"

/**
 * Keeps `<html lang>` and `<html dir>` in step with the active language.
 * Setting both unconditionally is cheap (the browser ignores unchanged values) and
 * fixes the old check, which compared only `lang` and could leave `dir` out of date.
 */
export default function ClientProviders({ children }: { children: React.ReactNode }) {
  const { isRTL } = useTranslation()

  useEffect(() => {
    const root = document.documentElement
    root.lang = isRTL ? "fa" : "en"
    root.dir = isRTL ? "rtl" : "ltr"
  }, [isRTL])

  return <>{children}</>
}
