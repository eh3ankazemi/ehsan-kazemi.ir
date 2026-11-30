"use client"

import en from "@/messages/en.json"
import fa from "@/messages/fa.json"
import { useLanguage } from "@/providers/LanguageProvider"

// Built once at module load instead of on every render of every component that uses the hook.
const translations = { en, fa }

/** Returns the message dictionary (and flags like `isRTL`) for the active language. */
export function useTranslation() {
  const { language } = useLanguage()

  return translations[language]
}
